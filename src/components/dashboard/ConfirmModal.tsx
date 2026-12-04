"use client";

import { useId } from "react";
import { AlertDialog, Button } from "@heroui/react";
import { Spinner } from "./Spinner";

const buttonClass = "h-11 w-full rounded-full text-sm";

// Kono kaj korar age "nishchit to?" jiggesh kore (logout, disconnect, notun URL).
// Kaj cholar shomoy (isPending) bondho kora jay na. Kaj shesh hole je kholeche shei bondho kore,
// tai error hole popup ta khola thake ar abar try kora jay.
export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel,
  isPending = false,
  danger = false,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel: string;
  isPending?: boolean;
  danger?: boolean; // connection kete jawar moto kaj hole lal button
}) {
  const descriptionId = useId();

  return (
    <AlertDialog.Backdrop
      isOpen={isOpen}
      onOpenChange={(open) => !open && onClose()}
      isDismissable={!isPending}
      isKeyboardDismissDisabled={isPending}
      className="bg-black/60 backdrop-blur-sm"
    >
      {/* Majhkhane: niche thakle drawer-er "Log out"-er thik upore porto, ar double tap-e
          confirm hoye jeto */}
      <AlertDialog.Container size="sm" placement="center">
        <AlertDialog.Dialog
          aria-describedby={descriptionId}
          className="rounded-[28px] border border-white/10 bg-[#1C1C1C] p-5 [--focus:rgb(255_255_255/0.4)] sm:p-6"
        >
          <AlertDialog.Header>
            <AlertDialog.Heading className="text-lg font-semibold tracking-tight text-white">
              {title}
            </AlertDialog.Heading>
          </AlertDialog.Header>
          <AlertDialog.Body>
            <p id={descriptionId} className="text-sm leading-relaxed text-pretty text-zinc-400">
              {description}
            </p>
          </AlertDialog.Body>
          {/* Duita button soman, tai spinner ashle kichu nore na */}
          <AlertDialog.Footer className="mt-6 grid grid-cols-2 gap-2">
            {/* autoFocus: bhule Enter chaple jeno kichu na hoy */}
            <Button
              autoFocus
              variant="tertiary"
              onPress={onClose}
              isDisabled={isPending}
              className={`${buttonClass} bg-white/6 font-medium text-zinc-200 hover:bg-white/10 hover:text-white`}
            >
              Cancel
            </Button>
            <Button
              variant={danger ? "danger" : "primary"}
              onPress={onConfirm}
              isPending={isPending}
              className={`${buttonClass} font-semibold ${
                danger ? "" : "bg-white text-[#141414] hover:bg-zinc-200"
              }`}
            >
              {isPending && <Spinner />}
              {confirmLabel}
            </Button>
          </AlertDialog.Footer>
        </AlertDialog.Dialog>
      </AlertDialog.Container>
    </AlertDialog.Backdrop>
  );
}
