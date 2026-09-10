import {
  signal,
  Widget,
  type WidgetConfigValues,
  type WritableSignal,
} from '@displayduck/base';

type ExampleConfig = WidgetConfigValues & {
  exampleBoolean?: boolean;
  exampleColorPicker?: string;
  exampleNumber?: number;
  exampleDropdown?: string;
  exampleWidgetPicker?: unknown;
  allowFocusGrab?: boolean;
};

export class DisplayDuckWidget extends Widget<ExampleConfig> {
  public readonly liveSignal: WritableSignal<boolean> = signal(false);

  private timer: ReturnType<typeof setInterval> | null = null;

  public onInit(): void {
    this.timer = setInterval(() => {
      this.liveSignal.update((value) => !value);
    }, 2000);

    console.info('[DisplayDuck Example] signal demo initialized', {
      config: this.config,
    });
  }

  public onDestroy(): void {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}
