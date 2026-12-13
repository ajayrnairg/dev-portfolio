import Link from "next/link";
import { useRouter } from "next/router";
import { Dialog, Button, Flex } from "@radix-ui/themes";
import { HiXMark } from "react-icons/hi2";

const ConfirmDialog = ({
  open,
  onOpenChange,
  title = "Confirm action",
  description = "Are you sure you want to continue?",
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  confirmTone = "danger",
  onConfirm,
  isBusy = false,
}) => {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Content
        className="bg-secondary text-ink border border-line/15 rounded-2xl shadow-2xl p-6"
        style={{ maxWidth: 440 }}
      >
        <div className="flex items-start justify-between gap-4 mb-3">
          <Dialog.Title size="4" className="text-ink font-bold">
            {title}
          </Dialog.Title>
          <Dialog.Close asChild>
            <button
              type="button"
              aria-label="Close confirmation dialog"
              className="p-1.5 rounded-lg border border-line/15 text-muted hover:text-ink hover:border-accent transition-colors cursor-pointer"
            >
              <HiXMark className="text-base" />
            </button>
          </Dialog.Close>
        </div>
        <Dialog.Description className="text-muted text-sm leading-relaxed mb-6">
          {description}
        </Dialog.Description>
        <Flex gap="3" justify="end">
          <Dialog.Close asChild>
            <button
              type="button"
              disabled={isBusy}
              className="px-4 py-2 rounded-full border border-line/15 bg-primary/60 text-ink text-sm font-medium hover:border-accent/60 transition-colors cursor-pointer disabled:opacity-50"
            >
              {cancelLabel}
            </button>
          </Dialog.Close>
          <Button
            type="button"
            color={confirmTone === "accent" ? "amber" : "red"}
            variant="solid"
            disabled={isBusy}
            onClick={onConfirm}
            className="cursor-pointer rounded-full"
          >
            {isBusy ? "Working..." : confirmLabel}
          </Button>
        </Flex>
      </Dialog.Content>
    </Dialog.Root>
  );
};

export default ConfirmDialog;
