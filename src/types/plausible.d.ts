declare global {
  var plausible:
    | ((event: string, options?: { props?: Record<string, string | number | boolean> }) => void)
    | undefined;
}

export {};
