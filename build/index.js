"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var src_exports = {};
__export(src_exports, {
  plugin: () => plugin
});
module.exports = __toCommonJS(src_exports);
function generatePythonRequestsCode(httpRequest) {
  const {
    method = "GET",
    url = "",
    headers = [],
    body = {},
    bodyType = null,
    urlParameters = []
  } = httpRequest;
  let code = "import requests\n";
  const hasJsonBody = bodyType === "json" || typeof body === "object" && body !== null && Object.keys(body).length > 0;
  if (hasJsonBody) {
    code += "import json\n";
  }
  code += "\n";
  const enabledUrlParams = urlParameters?.filter((param) => param.enabled !== false) || [];
  if (enabledUrlParams.length > 0) {
    const queryParams = enabledUrlParams.map(
      (param) => `"${escapeString(param.name)}": "${escapeString(param.value)}"`
    ).join(", ");
    code += `params = {${queryParams}}
`;
    code += `url = "${escapeString(url)}"

`;
  } else {
    code += `url = "${escapeString(url)}"

`;
  }
  if (hasJsonBody && body && typeof body === "object" && Object.keys(body).length > 0) {
    if (bodyType === "json") {
      code += `payload = json.dumps(${JSON.stringify(body, null, 4)})
`;
    } else if (bodyType === "form") {
      const formData = Object.entries(body).map(
        ([key, value]) => `  "${escapeString(key)}": "${escapeString(String(value))}"`
      ).join(",\n");
      code += `payload = {
${formData}
}
`;
    } else {
      code += `payload = json.dumps(${JSON.stringify(body, null, 4)})
`;
    }
    code += "\n";
  }
  const enabledHeaders = headers?.filter((header) => header.enabled !== false) || [];
  if (enabledHeaders.length > 0) {
    code += "headers = {\n";
    enabledHeaders.forEach((header) => {
      code += `  "${escapeString(header.name)}": "${escapeString(header.value)}",
`;
    });
    code += "}\n\n";
  }
  const methodUpper = method.toUpperCase();
  let requestCall = `response = requests.request("${methodUpper}", url`;
  if (enabledHeaders.length > 0) {
    requestCall += ", headers=headers";
  }
  if (hasJsonBody && body && typeof body === "object" && Object.keys(body).length > 0) {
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
function escapeString(str) {
  return str.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n").replace(/\r/g, "\\r");
}
var plugin = {
  httpRequestActions: [
    {
      label: "Copy as Python requests",
      icon: "copy",
      async onSelect(ctx, { httpRequest }) {
        try {
          const rendered_request = await ctx.httpRequest.render({
            httpRequest,
            purpose: "preview"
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
      }
    }
  ]
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  plugin
});
