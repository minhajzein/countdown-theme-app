import { useState, useCallback } from "react";
import { useLoaderData, useSubmit, useNavigation, redirect } from "react-router";
import {
    Page,
    Layout,
    Card,
    FormLayout,
    TextField,
    Select,
    Button,
    BlockStack,
    InlineGrid,
    Box,
    ColorPicker,
    Text,
    hsbToRgb,
    rgbToHex,
    hexToRgb,
    rgbToHsb
} from "@shopify/polaris";
import { authenticate } from "../shopify.server";
import { getTimer, updateTimer, deleteTimer } from "../models/timer.server";
import { ResourcePickerWrapper } from "../components/ResourcePickerWrapper";

// Helper to convert hex to HSB for Polaris ColorPicker
const hexToHsb = (hex: string) => {
    const rgb = hexToRgb(hex);
    return rgbToHsb(rgb);
}

export const loader = async ({ request, params }: { request: Request, params: any }) => {
    await authenticate.admin(request);

    if (!params.id || params.id === "undefined") {
        throw new Response("Not Found", { status: 404 });
    }

    const timer = await getTimer(params.id);
    if (!timer) {
        throw new Response("Not Found", { status: 404 });
    }
    return { timer };
};

export const action = async ({ request, params }: { request: Request, params: any }) => {
    await authenticate.admin(request);
    const formData = await request.formData();
    const intent = formData.get("intent");

    if (intent === "delete") {
        await deleteTimer(params.id);
        return redirect("/app");
    }

    const title = formData.get("title") as string;
    const type = formData.get("type") as string;
    const startDate = formData.get("startDate") as string;
    const endDate = formData.get("endDate") as string;
    const durationMinutes = formData.get("durationMinutes") as string;
    const status = formData.get("status") as string;
    const targetType = formData.get("targetType") as string;
    const targetIds = formData.get("targetIds") as string;

    const backgroundColor = formData.get("backgroundColor") as string;
    const textColor = formData.get("textColor") as string;
    const fontSize = formData.get("fontSize") as string;
    const position = formData.get("position") as string;

    const timerData = {
        title,
        type,
        status,
        targetType,
        targetIds: targetIds ? JSON.parse(targetIds) : [],
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
        durationMinutes: durationMinutes ? parseInt(durationMinutes) : undefined,
        designConfig: {
            backgroundColor,
            textColor,
            fontSize,
            position,
        },
    };

    await updateTimer(params.id, timerData);

    return redirect("/app");
};

export default function EditTimer() {
    const { timer } = useLoaderData<typeof loader>();
    const submit = useSubmit();
    const nav = useNavigation();
    const isSaving = nav.state === "submitting" && nav.formData?.get("intent") !== "delete";
    const isDeleting = nav.state === "submitting" && nav.formData?.get("intent") === "delete";

    const [title, setTitle] = useState(timer.title);
    const [type, setType] = useState(timer.type);
    const [status, setStatus] = useState(timer.status);

    // Parse Dates
    const start = timer.startDate ? new Date(timer.startDate) : null;
    const end = timer.endDate ? new Date(timer.endDate) : null;

    const [startDate, setStartDate] = useState(start ? start.toISOString().split('T')[0] : "");
    const [startTime, setStartTime] = useState(start ? start.toLocaleTimeString('en-GB') : "");
    const [endDate, setEndDate] = useState(end ? end.toISOString().split('T')[0] : "");
    const [endTime, setEndTime] = useState(end ? end.toLocaleTimeString('en-GB') : "");

    const [duration, setDuration] = useState(timer.durationMinutes ? String(timer.durationMinutes) : "60");
    const [targetType, setTargetType] = useState(timer.targetType);
    const [selectedResources, setSelectedResources] = useState<Array<{ id: string; title?: string }>>(
        (timer.targetIds || []).map((id: string) => ({ id, title: id }))
    );

    // Color State
    const initialBg = timer.designConfig?.backgroundColor || "#000000";
    const initialText = timer.designConfig?.textColor || "#ffffff";

    const [bgColor, setBgColor] = useState(hexToHsb(initialBg));
    const [textColor, setTextColor] = useState(hexToHsb(initialText));

    const handleUpdate = () => {
        const startDateTime = startDate && startTime ? `${startDate}T${startTime}` : "";
        const endDateTime = endDate && endTime ? `${endDate}T${endTime}` : "";

        const bgHex = rgbToHex(hsbToRgb(bgColor));
        const textHex = rgbToHex(hsbToRgb(textColor));

        const formData = new FormData();
        formData.append("title", title);
        formData.append("type", type);
        formData.append("status", status);
        formData.append("targetType", targetType);
        formData.append("targetIds", JSON.stringify(selectedResources.map(r => r.id)));
        if (type === "FIXED") {
            formData.append("startDate", startDateTime);
            formData.append("endDate", endDateTime);
        } else {
            formData.append("durationMinutes", duration);
        }
        formData.append("backgroundColor", bgHex);
        formData.append("textColor", textHex);
        formData.append("fontSize", "16px");
        formData.append("position", "TOP");

        submit(formData, { method: "post" });
    };

    const handleDelete = () => {
        if (confirm("Are you sure you want to delete this timer?")) {
            const formData = new FormData();
            formData.append("intent", "delete");
            submit(formData, { method: "post" });
        }
    }

    return (
        <Page
            title="Edit Timer"
            backAction={{ content: "Dashboard", url: "/app" }}
            secondaryActions={[
                { content: "Delete", onAction: handleDelete, destructive: true, loading: isDeleting }
            ]}
        >
            <Layout>
                <Layout.Section>
                    <Card>
                        <BlockStack gap="500">
                            <TextField
                                label="Timer Name"
                                value={title}
                                onChange={setTitle}
                                autoComplete="off"
                            />
                            <Select
                                label="Status"
                                options={[
                                    { label: "Active", value: "ACTIVE" },
                                    { label: "Paused", value: "PAUSED" },
                                ]}
                                value={status}
                                onChange={setStatus}
                            />

                            <Select
                                label="Timer Type"
                                options={[
                                    { label: "Fixed Date", value: "FIXED" },
                                    { label: "Evergreen", value: "EVERGREEN" },
                                ]}
                                value={type}
                                onChange={setType}
                            />

                            {type === "FIXED" ? (
                                <FormLayout>
                                    <FormLayout.Group>
                                        <TextField label="Start Date" type="date" value={startDate} onChange={setStartDate} autoComplete="off" />
                                        <TextField label="Start Time" type="time" value={startTime} onChange={setStartTime} autoComplete="off" />
                                    </FormLayout.Group>
                                    <FormLayout.Group>
                                        <TextField label="End Date" type="date" value={endDate} onChange={setEndDate} autoComplete="off" />
                                        <TextField label="End Time" type="time" value={endTime} onChange={setEndTime} autoComplete="off" />
                                    </FormLayout.Group>
                                </FormLayout>
                            ) : (
                                <TextField
                                    label="Duration (Minutes)"
                                    type="number"
                                    value={duration}
                                    onChange={setDuration}
                                    autoComplete="off"
                                />
                            )}

                            <Select
                                label="Targeting"
                                options={[
                                    { label: "All Products", value: "ALL" },
                                    { label: "Specific Products", value: "PRODUCT" },
                                    { label: "Specific Collections", value: "COLLECTION" },
                                ]}
                                value={targetType}
                                onChange={(value) => {
                                    setTargetType(value);
                                    if (value === "ALL") {
                                        setSelectedResources([]);
                                    }
                                }}
                            />

                            {(targetType === "PRODUCT" || targetType === "COLLECTION") && (
                                <ResourcePickerWrapper
                                    resourceType={targetType === "PRODUCT" ? "product" : "collection"}
                                    selectedResources={selectedResources}
                                    onSelectionChange={setSelectedResources}
                                />
                            )}

                            <Text as="h3" variant="headingSm">Design</Text>
                            <InlineGrid columns={2} gap="400">
                                <Box>
                                    <Text as="p">Background Color</Text>
                                    <div style={{ marginTop: '10px' }}>
                                        <ColorPicker onChange={setBgColor} color={bgColor} />
                                    </div>
                                </Box>
                                <Box>
                                    <Text as="p">Text Color</Text>
                                    <div style={{ marginTop: '10px' }}>
                                        <ColorPicker onChange={setTextColor} color={textColor} />
                                    </div>
                                </Box>
                            </InlineGrid>

                            <div style={{ marginTop: "1rem" }}>
                                <Button variant="primary" onClick={handleUpdate} loading={isSaving}>
                                    Update Timer
                                </Button>
                            </div>
                        </BlockStack>
                    </Card>
                </Layout.Section>
            </Layout>
        </Page>
    );
}
