import {PluginDefinition, HttpRequest} from "@yaakapp/api";

function generatePythonRequestsCode(httpRequest: Partial<HttpRequest>): string {
    // Validación defensiva para campos opcionales
    const { 
        method = 'GET', 
        url = '', 
        headers = [], 
        body = {}, 
        bodyType = null, 
        urlParameters = [] 
    } = httpRequest;

    let code = "import requests\n";

    // Add json import if needed
    const hasJsonBody = bodyType === "json" || (typeof body === 'object' && body !== null && Object.keys(body).length > 0);
    if (hasJsonBody) {
        code += "import json\n";
    }

    code += "\n";

    // Build URL with query parameters
    const enabledUrlParams = urlParameters?.filter(param => param.enabled !== false) || [];
    if (enabledUrlParams.length > 0) {
        const queryParams = enabledUrlParams.map(param => 
            `"${escapeString(param.name)}": "${escapeString(param.value)}"`
        ).join(", ");
        code += `params = {${queryParams}}\n`;
        code += `url = "${escapeString(url)}"\n\n`;
    } else {
        code += `url = "${escapeString(url)}"\n\n`;
    }

    // Handle request body
    if (hasJsonBody && body && typeof body === 'object' && Object.keys(body).length > 0) {
        if (bodyType === "json") {
            code += `payload = json.dumps(${JSON.stringify(body, null, 4)})\n`;
        } else if (bodyType === "form") {
            // Handle form data
            const formData = Object.entries(body).map(([key, value]) => 
                `  "${escapeString(key)}": "${escapeString(String(value))}"`
            ).join(",\n");
            code += `payload = {\n${formData}\n}\n`;
        } else {
            code += `payload = json.dumps(${JSON.stringify(body, null, 4)})\n`;
        }
        code += "\n";
    }

    // Handle headers
    const enabledHeaders = headers?.filter(header => header.enabled !== false) || [];
    if (enabledHeaders.length > 0) {
        code += "headers = {\n";
        enabledHeaders.forEach(header => {
            code += `  "${escapeString(header.name)}": "${escapeString(header.value)}",\n`;
        });
        code += "}\n\n";
    }

    // Build the request call
    const methodUpper = method.toUpperCase();
    let requestCall = `response = requests.request("${methodUpper}", url`;

    if (enabledHeaders.length > 0) {
        requestCall += ", headers=headers";
    }

    if (hasJsonBody && body && typeof body === 'object' && Object.keys(body).length > 0) {
        if (bodyType === "json") {
            requestCall += ", data=payload";
        } else if (bodyType === "form") {
            requestCall += ", data=payload";
        } else {
            requestCall += ", data=payload";
        }
    }

    if (enabledUrlParams.length > 0) {
        requestCall += ", params=params";
    }

    requestCall += ")";

    code += requestCall + "\n\n";
    code += "print(response.text)";

    return code;
}

function escapeString(str: string): string {
    return str.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n').replace(/\r/g, '\\r');
}

export const plugin: PluginDefinition = {
    httpRequestActions: [
        {
            label: "Copy as Python requests",
            icon: "copy",
            async onSelect(ctx, { httpRequest }) {
                try {
                    // Resolver variables de entorno ANTES de generar código
                    const rendered_request = await ctx.httpRequest.render({
                        httpRequest: httpRequest,
                        purpose: 'preview',
                    });
                    const pythonCode = generatePythonRequestsCode(rendered_request);
                    await ctx.clipboard.copyText(pythonCode);
                    await ctx.toast.show({
                        color: "success",
                        message: "Python requests code copied to clipboard!"
                    });
                } catch (error) {
                    await ctx.toast.show({
                        color: "danger",
                        message: "Error generating Python code: " + (error instanceof Error ? error.message : String(error))
                    });
                }
            },
        },
    ],
};
