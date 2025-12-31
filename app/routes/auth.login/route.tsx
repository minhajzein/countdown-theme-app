import { AppProvider as PolarisAppProvider, Page, Card, FormLayout, TextField, Button, BlockStack, Text } from "@shopify/polaris";
import translations from "@shopify/polaris/locales/en.json";
import { useState } from "react";
import type { ActionFunctionArgs, LoaderFunctionArgs } from "react-router";
import { Form, useActionData, useLoaderData } from "react-router";

import { login } from "../../shopify.server";
import { loginErrorMessage } from "./error.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const errors = loginErrorMessage(await login(request));

  return { errors };
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const errors = loginErrorMessage(await login(request));

  return {
    errors,
  };
};

export default function Auth() {
  const loaderData = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();
  const [shop, setShop] = useState("");
  const { errors } = actionData || loaderData;

  return (
    <PolarisAppProvider i18n={translations}>
      <Page narrowWidth>
        <div style={{ marginTop: '100px' }}>
          <Card>
            <BlockStack gap="500">
              <Text as="h2" variant="headingMd">Log in</Text>
              <Form method="post">
                <FormLayout>
                  <TextField
                    name="shop"
                    label="Shop domain"
                    helpText="example.myshopify.com"
                    value={shop}
                    onChange={(val) => setShop(val)}
                    autoComplete="on"
                    error={errors.shop}
                  />
                  <Button submit variant="primary">Log in</Button>
                </FormLayout>
              </Form>
            </BlockStack>
          </Card>
        </div>
      </Page>
    </PolarisAppProvider>
  );
}
