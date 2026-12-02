import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/renderer/components/ui/card";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/renderer/components/ui/field";
import { Switch } from "@/renderer/components/ui/switch";
import { useToggleMonitor } from "@/renderer/hooks/use-toggle-monitor";

function General() {
  const { handleChange, isStopMonitor } = useToggleMonitor();

  return (
    <div className="mx-auto w-full max-w-xl">
      <Card>
        <CardHeader>
          <CardTitle>Clipboard monitoring</CardTitle>
          <CardDescription>Choose whether easyPaste records new clipboard entries.</CardDescription>
        </CardHeader>

        <CardContent>
          <FieldGroup>
            <Field orientation="horizontal">
              <FieldContent>
                <FieldLabel htmlFor="stop-monitor">Stop monitoring</FieldLabel>
                <FieldDescription>
                  Pause recording new entries. Existing history stays available.
                </FieldDescription>
              </FieldContent>
              <Switch id="stop-monitor" checked={isStopMonitor} onCheckedChange={handleChange} />
            </Field>
          </FieldGroup>
        </CardContent>
      </Card>
    </div>
  );
}

export default General;
