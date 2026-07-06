import { Button } from "../../ui/button";
import DocsDemoFrame from "./DocsDemoFrame";

// Renders the real Button component through every variant/size its own CVA
// config (buttonVariants) defines — a live gallery instead of a screenshot,
// so it can't go stale the way a picture of the button would if the theme
// or variant list ever changes.
const VARIANTS = ["default", "outline", "secondary", "ghost", "destructive", "link"] as const;
const SIZES = ["xs", "sm", "default", "lg"] as const;

function ButtonVariantsDemo() {
  return (
    <DocsDemoFrame caption="Every variant and size buttonVariants defines">
      <div className="flex w-full flex-col items-center gap-6">
        <div className="flex flex-wrap items-center justify-center gap-3">
          {VARIANTS.map((variant) => (
            <Button key={variant} variant={variant}>
              {variant}
            </Button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          {SIZES.map((size) => (
            <Button key={size} size={size}>
              size="{size}"
            </Button>
          ))}
        </div>
      </div>
    </DocsDemoFrame>
  );
}

export default ButtonVariantsDemo;
