// app/routes/app._index.tsx
import { useLoaderData, Link, useNavigate } from "react-router";
import { TitleBar } from "@shopify/app-bridge-react";
import {
  Page,
  Layout,
  Card,
  IndexTable,
  Button,
  Text,
  Badge,
  EmptyState,
  BlockStack,
  Spinner
} from "@shopify/polaris";
import { authenticate } from "../shopify.server";
import { getTimers } from "../models/timer.server";
import { useEffect, useState } from "react";

export const loader = async ({ request }: { request: Request }) => {
  const { session } = await authenticate.admin(request);
  const timers = await getTimers(session.shop);
  return { timers };
};

export default function Index() {
  const { timers } = useLoaderData<typeof loader>();
  const navigate = useNavigate();

  console.log("[Dashboard] Rendering with timers:", timers?.length);

  // Guard against hydration mismatch by checking if we are on client
  const [isClient, setIsClient] = useState(false);
  useEffect(() => {
    setIsClient(true);
    console.log("[Dashboard] Hydrated on client");
  }, []);

  const emptyStateMarkup = (
    <EmptyState
      heading="Create your first countdown timer"
      action={{
        content: "Create Timer",
        onAction: () => navigate("/app/timers/new"),
      }}
      image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
    >
      <p>Drive urgency and increase conversions with custom countdown timers.</p>
    </EmptyState>
  );

  const rowMarkup = (timers || []).map(
    (timer, index) => {
      const { _id, title, type, status, startDate, endDate, durationMinutes, targetType, targetIds } = timer;
      const id = String(_id || (timer as any).id);

      // Format target display
      let targetDisplay = "All Products";
      if (targetType === "PRODUCT" && targetIds?.length > 0) {
        targetDisplay = `${targetIds.length} Product${targetIds.length !== 1 ? 's' : ''}`;
      } else if (targetType === "COLLECTION" && targetIds?.length > 0) {
        targetDisplay = `${targetIds.length} Collection${targetIds.length !== 1 ? 's' : ''}`;
      }

      return (
        <IndexTable.Row id={String(id)} key={String(id)} position={index}>
          <IndexTable.Cell>
            <Text variant="bodyMd" fontWeight="bold" as="span">
              {title}
            </Text>
          </IndexTable.Cell>
          <IndexTable.Cell>
            <Badge tone={status === "ACTIVE" ? "success" : "attention"}>
              {status}
            </Badge>
          </IndexTable.Cell>
          <IndexTable.Cell>{type}</IndexTable.Cell>
          <IndexTable.Cell>
            {type === "FIXED" && startDate && endDate ? (
              `${new Date(startDate).toLocaleDateString()} - ${new Date(endDate).toLocaleDateString()}`
            ) : type === "EVERGREEN" && durationMinutes ? (
              durationMinutes >= 60
                ? `${Math.floor(durationMinutes / 60)} hour${Math.floor(durationMinutes / 60) !== 1 ? 's' : ''}`
                : `${durationMinutes} minute${durationMinutes !== 1 ? 's' : ''}`
            ) : (
              "-"
            )}
          </IndexTable.Cell>
          <IndexTable.Cell>
            <Text variant="bodyMd" as="span">{targetDisplay}</Text>
          </IndexTable.Cell>
          <IndexTable.Cell>
            <Button onClick={() => navigate(`/app/timers/${id}`)} variant="plain">Edit</Button>
          </IndexTable.Cell>
        </IndexTable.Row>
      );
    }
  );

  if (!isClient) {
    return (
      <Page title="Countdown Timers">
        <Layout>
          <Layout.Section>
            <Card>
              <div style={{ textAlign: 'center', padding: '100px' }}>
                <BlockStack gap="500">
                  <div style={{ display: 'flex', justifyContent: 'center' }}>
                    <Spinner size="large" />
                  </div>
                  <Text variant="bodyMd" as="p" tone="subdued">Loading timers...</Text>
                </BlockStack>
              </div>
            </Card>
          </Layout.Section>
        </Layout>
      </Page>
    );
  }

  return (
    <Page
      title="Countdown Timers"
      primaryAction={{
        content: "Create Timer",
        onAction: () => navigate("/app/timers/new")
      }}
    >
      <TitleBar title="Dashboard" />

      <Layout>
        <Layout.Section>
          <Card padding="0">
            {timers.length === 0 ? (
              <div style={{ padding: '60px 0' }}>
                {emptyStateMarkup}
              </div>
            ) : (
              <IndexTable
                resourceName={{ singular: "timer", plural: "timers" }}
                itemCount={timers.length}
                headings={[
                  { title: "Title" },
                  { title: "Status" },
                  { title: "Type" },
                  { title: "Dates" },
                  { title: "Target" },
                  { title: "Actions" },
                ]}
                selectable={false}
              >
                {rowMarkup}
              </IndexTable>
            )}
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
