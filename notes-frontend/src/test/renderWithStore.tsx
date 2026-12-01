import React from "react";
import { render } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import notesReducer from "../store/notesSlice";

export function renderWithStore(ui: React.ReactElement) {
  const store = configureStore({ reducer: { notes: notesReducer } });
  return render(<Provider store={store}>{ui}</Provider>);
}

