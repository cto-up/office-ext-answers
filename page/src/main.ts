import { createApp } from "vue";
import { connect } from "office-app-sdk";
import {
  defineParts,
  OfficeButton,
  OfficeEditor,
  OfficeField,
  OfficeList,
  OfficeSplit,
  OfficeToast,
} from "office-app-sdk/parts";
import App from "./App.vue";
import "./answers.css";

defineParts(
  OfficeButton,
  OfficeEditor,
  OfficeField,
  OfficeList,
  OfficeSplit,
  OfficeToast,
);
void connect().then((app) => {
  document.documentElement.lang = app.context.locale;
  createApp(App, { app }).mount("#app");
});
