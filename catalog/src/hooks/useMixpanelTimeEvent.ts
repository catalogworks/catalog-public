import { useEffect } from "react";
import mixpanel from "mixpanel-browser";

const useMixpanelTimeEvent = (
  loading: boolean,
  event: string,
  view: string,
) => {
  useEffect(() => {
    if (loading) {
      mixpanel.time_event(event);
    } else {
      mixpanel.track(event, { view });
    }
  }, [event, loading, view]);
};

export default useMixpanelTimeEvent;
