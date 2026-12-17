"use client";

import { Trans, useLingui } from "@lingui/react/macro";
import { PlusIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TimePicker } from "@/components/TimePicker";
import { MAX_EXTRA_DIGEST_TIMES } from "./digest-times";

// Fork: further times the digest goes out on the same days.
export function ExtraDigestTimes({
  times,
  onChange,
}: {
  times: string[];
  onChange: (times: string[]) => void;
}) {
  const { t } = useLingui();

  return (
    <div className="mt-3 space-y-2">
      {times.map((time, index) => (
        <div key={index} className="flex items-end gap-2">
          <TimePicker
            id={`extra-time-${index}`}
            label={t`and at`}
            value={time}
            onChange={(value) =>
              onChange(times.map((old, i) => (i === index ? value : old)))
            }
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={t`Remove time`}
            onClick={() => onChange(times.filter((_, i) => i !== index))}
          >
            <XIcon className="size-4" />
          </Button>
        </div>
      ))}
      {times.length < MAX_EXTRA_DIGEST_TIMES && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onChange([...times, "13:00"])}
        >
          <PlusIcon className="mr-1 size-4" />
          <Trans>Add another time</Trans>
        </Button>
      )}
    </div>
  );
}
