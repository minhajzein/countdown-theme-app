import { Page, Layout, Card, Text, BlockStack, List, Link } from "@shopify/polaris";

export default function AdditionalPage() {
  return (
    <Page
      title="Additional page"
      backAction={{ content: "Dashboard", url: "/app" }}
    >
      <Layout>
        <Layout.Section>
          <Card>
            <BlockStack gap="500">
              <Text as="h2" variant="headingMd">
                Multiple pages
              </Text>
              <Text as="p">
                The app template comes with an additional page which demonstrates
                how to create multiple pages within app navigation using{" "}
                <Link
                  url="https://shopify.dev/docs/apps/tools/app-bridge"
                  external
                >
                  App Bridge
                </Link>
                .
              </Text>
              <Text as="p">
                To create your own page and have it show up in the app navigation,
                add a page inside <code>app/routes</code>, and a link to it in the{" "}
                <code>NavMenu</code> component found in{" "}
                <code>app/routes/app.tsx</code>.
              </Text>
            </BlockStack>
          </Card>
        </Layout.Section>
        <Layout.Section variant="oneThird">
          <Card>
            <BlockStack gap="200">
              <Text as="h2" variant="headingMd">
                Resources
              </Text>
              <List>
                <List.Item>
                  <Link
                    url="https://shopify.dev/docs/apps/design-guidelines/navigation#app-nav"
                    external
                  >
                    App nav best practices
                  </Link>
                </List.Item>
              </List>
            </BlockStack>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
