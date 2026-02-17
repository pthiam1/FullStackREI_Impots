import { HydraAdmin } from "@api-platform/admin";

const App = () => (
  <HydraAdmin
    entrypoint="https://localhost"
    title="API Platform admin"
  ></HydraAdmin>
);

export default App;
