import {PluginDefinition} from "@yaakapp/api";

export const plugin: PluginDefinition = {
    httpRequestActions: [
        {
            label: "Copy as requests",
            icon: "info",
            async onSelect(ctx, args) {
                ctx.clipboard.copyText("foo")
                await ctx.toast.show({
                    color: "success",
                    message: "copied"
                });
            },
        },
    ],
};
