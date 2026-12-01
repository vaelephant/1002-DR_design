/** Shared by Input/Textarea and the native-control compatibility export. */
export const controlStyles = "w-full min-w-0 rounded-lg border border-input bg-transparent px-(--control-px) text-base transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40";

export const nativeControlStyles = `${controlStyles} py-1 [&:not(textarea)]:h-(--control-height) [&:is(textarea)]:min-h-16`;
