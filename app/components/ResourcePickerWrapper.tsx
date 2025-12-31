import { useState } from "react";
import { Button, BlockStack, InlineStack, Tag, Text } from "@shopify/polaris";

interface Resource {
    id: string;
    title?: string;
    handle?: string;
}

interface ResourcePickerWrapperProps {
    resourceType: "product" | "collection";
    selectedResources: Resource[];
    onSelectionChange: (resources: Resource[]) => void;
}

export function ResourcePickerWrapper({
    resourceType,
    selectedResources,
    onSelectionChange,
}: ResourcePickerWrapperProps) {
    const [pickerOpen, setPickerOpen] = useState(false);

    const handleSelectResources = async () => {
        // Use Shopify App Bridge ResourcePicker
        const resourcePicker = await (window as any).shopify.resourcePicker({
            type: resourceType,
            multiple: true,
            action: "select",
        });

        if (resourcePicker) {
            const selection = resourcePicker.map((item: any) => ({
                id: item.id,
                title: item.title || item.handle,
            }));
            onSelectionChange(selection);
        }
    };

    const handleRemoveResource = (id: string) => {
        onSelectionChange(selectedResources.filter((r) => r.id !== id));
    };

    return (
        <BlockStack gap="300">
            <Button onClick={handleSelectResources}>
                Select {resourceType === "product" ? "Products" : "Collections"}
            </Button>

            {selectedResources.length > 0 && (
                <BlockStack gap="200">
                    <Text as="p" variant="bodyMd" tone="subdued">
                        Selected {resourceType === "product" ? "products" : "collections"} ({selectedResources.length}):
                    </Text>
                    <InlineStack gap="200" wrap>
                        {selectedResources.map((resource) => (
                            <Tag key={resource.id} onRemove={() => handleRemoveResource(resource.id)}>
                                {resource.title || resource.id}
                            </Tag>
                        ))}
                    </InlineStack>
                </BlockStack>
            )}
        </BlockStack>
    );
}
