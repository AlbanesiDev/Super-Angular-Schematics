import { RunContext, SchematicKind } from "../core/types";
import { serviceWizard } from "./service/wizard";
// import { componentWizard } from "./component/wizard";
// import { directiveWizard } from "./directive/wizard";
// import { pipeWizard } from "./pipe/wizard";
// import { guardWizard } from "./guard/wizard";
// import { resolverWizard } from "./resolver/wizard";
// import { interceptorWizard } from "./interceptor/wizard";
// import { interfaceWizard } from "./interface/wizard";
// import { classWizard } from "./class/wizard";
// import { routesWizard } from "./routes/wizard";
// import { legacyWizard } from "./legacy/wizard";

export async function openWizardFor(kind: SchematicKind, ctx: RunContext) {
  switch (kind) {
    case "service":
      return serviceWizard(ctx);
    // case "component":
    //   return componentWizard(ctx);
    // case "directive":
    //   return directiveWizard(ctx);
    // case "pipe":
    //   return pipeWizard(ctx);
    // case "guard":
    //   return guardWizard(ctx);
    // case "resolver":
    //   return resolverWizard(ctx);
    // case "interceptor":
    //   return interceptorWizard(ctx);
    // case "interface":
    //   return interfaceWizard(ctx);
    // case "class":
    //   return classWizard(ctx);
    // case "routes":
    //   return routesWizard(ctx);
    // case "legacy":
    //   return legacyWizard(ctx);
  }
}
