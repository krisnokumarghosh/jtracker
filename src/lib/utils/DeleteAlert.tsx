import { TrashBin } from "@gravity-ui/icons";
import { AlertDialog, Button } from "@heroui/react";
import React, { Dispatch, SetStateAction, useState } from "react";
import { Applications } from "../dataInterfase/application";
import { deleteApplicationAction } from "../actions/applications";
import { errorToast, successToast } from "../toasts";

type DeleteAlertProps = {
  app: Applications;
  setApplications: Dispatch<SetStateAction<Applications[]>>;
  setTotal: Dispatch<SetStateAction<number>>;
};

const DeleteAlert = ({ app, setApplications, setTotal }: DeleteAlertProps) => {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const res = await deleteApplicationAction(app._id);

      if (res?.success) {
        successToast("Application deleted successfully");
        setApplications((prev) => prev.filter((a) => a._id !== app._id));
        setTotal((prev) => prev - 1);
      } else {
        errorToast(res?.error || "Failed to delete application");
      }
    } catch (error) {
      errorToast("Something went wrong");
    }
    setIsDeleting(false);
  };

  return (
    <AlertDialog>
      <Button variant="danger" className="bg-transparent inline-flex items-center justify-center rounded-lg p-2 text-zinc-400 hover:bg-rose-500/10 hover:text-rose-400">
        <TrashBin className="h-4 w-4" />
      </Button>
      <AlertDialog.Backdrop >
        <AlertDialog.Container>
          <AlertDialog.Dialog className="sm:max-w-100 bg-[#141414]">
            <AlertDialog.CloseTrigger className="bg-zinc-700 text-white/70  hover:text-white"/>
            <AlertDialog.Header>
              <AlertDialog.Heading className="text-white/80">Delete application?</AlertDialog.Heading>
            </AlertDialog.Header>
            <AlertDialog.Body>
              <p className="text-white/70">
                This will permanently delete your application for{" "}
                <strong className="text-white">{app.companyName}</strong> ({app.position}).
                This action cannot be undone.
              </p>
            </AlertDialog.Body>
            <AlertDialog.Footer>
              <Button slot="close" variant="tertiary" className="bg-zinc-700 text-white/70  hover:text-white">
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={handleDelete}
                isDisabled={isDeleting}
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
