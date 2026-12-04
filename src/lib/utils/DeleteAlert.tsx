import { TrashBin } from "@gravity-ui/icons";
import { AlertDialog, Button } from "@heroui/react";
import React, { Dispatch, SetStateAction, useState } from "react";
import { Applications } from "../dataInterfase/application";
import { deleteApplicationAction } from "../actions/applications";
import { errorToast, successToast } from "../toasts";

type DeleteAlertProps = {
  app: Pick<Applications, "_id" | "companyName" | "position">;
  setApplications?: Dispatch<SetStateAction<Applications[]>>;
  setTotal?: Dispatch<SetStateAction<number>>;
  onSuccess?: () => void;
  showText?: boolean;
  className?: string;
};

const DeleteAlert = ({
  app,
  setApplications,
  setTotal,
  onSuccess,
  showText = false,
  className,
}: DeleteAlertProps) => {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const res = await deleteApplicationAction(app._id);

      if (res?.success) {
        successToast("Application deleted successfully");
        setApplications?.((prev) => prev.filter((a) => a._id !== app._id));
        setTotal?.((prev) => prev - 1);
        onSuccess?.();
      } else {
        errorToast(res?.error || "Failed to delete application");
      }
    } catch {
      errorToast("Something went wrong");
    }
    setIsDeleting(false);
  };

  const defaultButtonClass = showText
    ? "inline-flex h-8 items-center gap-1.5 rounded-full border border-white/10 bg-transparent px-3 text-xs font-medium text-zinc-400 transition-colors hover:border-rose-400/30 hover:bg-rose-500/10 hover:text-rose-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400/40 cursor-pointer"
    : "bg-transparent inline-flex items-center justify-center rounded-full p-2 text-zinc-400 hover:bg-rose-500/10 hover:text-rose-400 cursor-pointer";

  return (
    <AlertDialog>
      <Button
        variant="danger"
        className={className || defaultButtonClass}
        onClick={(e) => e.stopPropagation()}
        aria-label="Delete application"
      >
        <TrashBin className={showText ? "h-3.5 w-3.5" : "h-4 w-4"} />
        {showText && <span>Delete</span>}
      </Button>
      <AlertDialog.Backdrop>
        <AlertDialog.Container>
          <AlertDialog.Dialog className="sm:max-w-md bg-[#141414] border border-white/10">
            <AlertDialog.CloseTrigger className="rounded-full bg-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-700" />
            <AlertDialog.Header>
              <AlertDialog.Heading className="text-white">Delete application?</AlertDialog.Heading>
            </AlertDialog.Header>
            <AlertDialog.Body>
              <p className="text-sm leading-relaxed text-zinc-400">
                This will permanently delete your application for{" "}
                <strong className="font-semibold text-white">
                  {app.companyName}{app.position && ` (${app.position})`}
                </strong>
                . This action cannot be undone.
              </p>
            </AlertDialog.Body>
            <AlertDialog.Footer>
              <Button
                slot="close"
                variant="tertiary"
                className="rounded-full bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-white"
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={handleDelete}
                isDisabled={isDeleting}
                className="rounded-full"
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </Button>
            </AlertDialog.Footer>
          </AlertDialog.Dialog>
        </AlertDialog.Container>
      </AlertDialog.Backdrop>
    </AlertDialog>
  );
};

export default DeleteAlert;
