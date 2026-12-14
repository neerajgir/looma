export const WORKSPACE_EVENTS = {
  save: "looma:save",
  importScene: "looma:import",
  exportScene: "looma:export",
  presence: "looma:presence",
  status: "looma:status",
  docUpdated: "looma:doc-updated",
} as const;

export type WorkspaceSaveStatus =
  | "idle"
  | "saving"
  | "saved"
  | "error"
  | "view-only"
  | "loading";

export type WorkspaceStatusDetail = {
  status: WorkspaceSaveStatus;
  loaded: boolean;
};

export type WorkspacePresence = {
  clientId: string;
  name: string;
  color: string;
};

export type WorkspaceExportFormat = "json" | "png" | "svg";

export function dispatchWorkspaceEvent<T>(name: string, detail?: T) {
  window.dispatchEvent(new CustomEvent(name, { detail }));
}
