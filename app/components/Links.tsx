import { Links as ReactRouterLinks } from "react-router";

export function Links() {
    return (
        <>
            <ReactRouterLinks />
            <link
                rel="stylesheet"
                href="/node_modules/@shopify/polaris/build/esm/styles.css"
                data-polaris="true"
            />
        </>
    );
}
