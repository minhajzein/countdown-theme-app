import { useState, useCallback } from "react";
import { useActionData, useSubmit, useNavigation, redirect } from "react-router";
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
import { createTimer } from "../models/timer.server";
import { ResourcePickerWrapper } from "../components/ResourcePickerWrapper";

export const loader = async ({ request }: { request: Request }) => {
    await authenticate.admin(request);
    return null;
};

export const action = async ({ request }: { request: Request }) => {
    const { session } = await authenticate.admin(request);
    const formData = await request.formData();

    const title = formData.get("title") as string;
    const type = formData.get("type") as string;
    const startDate = formData.get("startDate") as string;
    const endDate = formData.get("endDate") as string;
    const durationMinutes = formData.get("durationMinutes") as string;
    const status = formData.get("status") as string;
    const targetType = formData.get("targetType") as string;
    const targetIds = formData.get("targetIds") as string;

    // Design config
    const backgroundColor = formData.get("backgroundColor") as string;
    const textColor = formData.get("textColor") as string;
    const fontSize = formData.get("fontSize") as string;
    const position = formData.get("position") as string;

    const timerData = {
        shop: session.shop,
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

    await createTimer(timerData);

    return redirect("/app");
};

export default function NewTimer() {
    const submit = useSubmit();
    const nav = useNavigation();
    const isSaving = nav.state === "submitting";

    const [title, setTitle] = useState("");
    const [type, setType] = useState("FIXED");
    const [status, setStatus] = useState("ACTIVE");
    const [startDate, setStartDate] = useState("");
    const [startTime, setStartTime] = useState("");
    const [endDate, setEndDate] = useState("");
    const [endTime, setEndTime] = useState("");
    const [duration, setDuration] = useState("60");
    const [targetType, setTargetType] = useState("ALL");
    const [selectedResources, setSelectedResources] = useState<Array<{ id: string; title?: string }>>([]);

    // Color State
    const [bgColor, setBgColor] = useState({ hue: 0, saturation: 0, brightness: 0 }); // Black
    const [textColor, setTextColor] = useState({ hue: 0, saturation: 0, brightness: 1 }); // White

    const handleCreate = () => {
        const startDateTime = startDate && startTime ? `${startDate}T${startTime}` : "";
        const endDateTime = endDate && endTime ? `${endDate}T${endTime}` : "";

        // Convert HSB to Hex for storage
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
        formData.append("fontSize", "16px"); // Default for now
        formData.append("position", "TOP"); // Default for now

        submit(formData, { method: "post" });
    };

    return (
        <Page title="Create New Timer" backAction={{ content: "Dashboard", url: "/app" }}>
            <Layout>
                <Layout.Section>
                    <Card>
                        <BlockStack gap="500">
                            <TextField
                                label="Timer Name"
                                value={title}
                                onChange={setTitle}
                                autoComplete="off"
                                placeholder="e.g. Flash Sale"
                            />

                            <Select
                                label="Timer Type"
                                options={[
                                    { label: "Fixed Date", value: "FIXED" },
                                    { label: "Evergreen (Evergreen)", value: "EVERGREEN" },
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
                                    helpText="How long the timer runs for each visitor."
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
                                <Button variant="primary" onClick={handleCreate} loading={isSaving}>
                                    Create Timer
                                </Button>
                            </div>
                        </BlockStack>
                    </Card>
                </Layout.Section>
            </Layout>
        </Page>
    );
}
