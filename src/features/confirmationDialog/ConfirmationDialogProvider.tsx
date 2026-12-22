import CONFIG from "@/configs";
import { ProviderProps, useState } from "react";
import ConfirmationDialogContext, { ConfirmationDialogContextType } from "./ConfirmationDialogContext";
import ConfirmationDialogOptions from "./ConfirmationDialogOptions";

type ConfirmationDialogProviderProps = Omit<ProviderProps<ConfirmationDialogContextType>, "value">;

export default function ConfirmationDialogProvider(props: ConfirmationDialogProviderProps) {
  const [open, setOpen] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [title, setTitle] = useState<string>("");
  const [description, setDescription] = useState<string | undefined>();
  const [cancelButtonText, setCancelButtonText] = useState<string>("Cancel");
  const [confirmButtonText, setConfirmButtonText] = useState<string>("Confirm");
  const [hideCancelButton, setHideCancelButton] = useState<boolean>(false);
  // functions in state must be set through an updater, otherwise React would call them
  const [onCancel, setOnCancel] = useState<ConfirmationDialogContextType["onCancel"]>(() => CONFIG.EMPTY_FUNCTION);
  const [onConfirm, setOnConfirm] = useState<ConfirmationDialogContextType["onConfirm"]>(() => CONFIG.EMPTY_FUNCTION);
  const [preventCloseOnConfirm, setPreventCloseOnConfirm] = useState<boolean>(false);

  const openDialog = (title: string, options?: ConfirmationDialogOptions) => {
    setOpen(true);
    setTitle(title);
    if (options) {
      setDescription(options.description);
      setCancelButtonText(options.cancelButtonText || "Cancel");
      setConfirmButtonText(options.confirmButtonText || "Confirm");
      setHideCancelButton(!!options.hideCancelButton);
      setOnCancel(() => options.onCancel || CONFIG.EMPTY_FUNCTION);
      setOnConfirm(() => options.onConfirm || CONFIG.EMPTY_FUNCTION);
      setPreventCloseOnConfirm(!!options.preventCloseOnConfirm);
    } else {
      setDescription(undefined);
      setCancelButtonText("Cancel");
      setConfirmButtonText("Confirm");
      setHideCancelButton(false);
      setOnCancel(() => CONFIG.EMPTY_FUNCTION);
      setOnConfirm(() => CONFIG.EMPTY_FUNCTION);
      setPreventCloseOnConfirm(false);
    }
  };

  const closeDialog = () => {
    setOpen(false);
  };

  return (
    <ConfirmationDialogContext.Provider
      value={{
        openDialog,
        closeDialog,
        setLoading,
        open,
        loading,
        title,
        description,
        cancelButtonText,
        confirmButtonText,
        hideCancelButton,
        onCancel,
        onConfirm,
        preventCloseOnConfirm,
      }}
      {...props}
    />
  );
}
