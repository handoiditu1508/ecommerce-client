import CONFIG from "@/configs";
import useAppDispatch from "@/hooks/useAppDispatch";
import useAppSelector from "@/hooks/useAppSelector";
import { nextNotification, notificationSelectors } from "@/redux/slices/notificationSlice";
import CloseIcon from "@mui/icons-material/Close";
import Alert from "@mui/material/Alert";
import IconButton from "@mui/material/IconButton";
import Snackbar from "@mui/material/Snackbar";
import React, { useState } from "react";

function NotificationSnackbar() {
  const dispatch = useAppDispatch();
  const currentNotification = useAppSelector(notificationSelectors.currentNotification);

  // id of the notification the user closed; any new notification is open until closed
  const [closedNotificationId, setClosedNotificationId] = useState<React.Key>();
  const open = !!currentNotification && currentNotification.id !== closedNotificationId;

  const handleClose = (event: React.SyntheticEvent | Event, reason?: string) => {
    if (reason === "clickaway") {
      return;
    }
    if (reason === "closebutton") {
      dispatch(nextNotification());
    }
    setClosedNotificationId(currentNotification?.id);
  };

  const handleClickCloseButton = (event: React.SyntheticEvent | Event) => handleClose(event, "closebutton");

  const action = (
    <IconButton
      size="small"
      aria-label="close"
      color="inherit"
      onClick={handleClickCloseButton}>
      <CloseIcon fontSize="small" />
    </IconButton>
  );

  return (currentNotification
    ? <Snackbar
      key={currentNotification.id}
      open={open}
      autoHideDuration={CONFIG.NOTIFICATION_MESSAGE_TIMEOUT}
      message={!currentNotification.severity && currentNotification.text}
      action={!currentNotification.severity && action}
      onClose={handleClose}>
      {currentNotification.severity && <Alert
        severity={currentNotification.severity}
        elevation={6}
        variant="filled"
        sx={{ width: "100%" }}
        onClose={handleClickCloseButton}>
        {currentNotification.text}
      </Alert>}
    </Snackbar>
    : null);
}

export default NotificationSnackbar;
