import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LoadingIcon } from "@/components/ui/loading-icon";
import type {
  AuthModeSwitchProps,
  AuthPanelHeadingProps,
  AuthSubmitButtonProps,
} from "@/lib/types";

export function AuthPanelHeading({
  title,
  description,
}: AuthPanelHeadingProps) {
  return (
    <>
      <h2
        id="auth-title"
        className="text-[34px] leading-[1.2] font-bold tracking-[-0.04em]"
      >
        {title}
      </h2>
      <p className="mt-[18px] text-sm text-[#647980]">{description}</p>
    </>
  );
}

export function AuthSubmitButton({
  pending,
  disabled = pending,
  label,
  pendingLabel,
}: AuthSubmitButtonProps) {
  return (
    <Button
      type="submit"
      disabled={disabled}
      className="h-[53px] w-full rounded-[14px] bg-[#147f73] text-[15px] font-bold text-white hover:bg-[#106c62]"
    >
      {pending && <LoadingIcon />}
      {pending ? pendingLabel : label}
    </Button>
  );
}

export function AuthModeSwitch({ mode }: AuthModeSwitchProps) {
  const isLogin = mode === "login";

  return (
    <Link
      href={isLogin ? "/register" : "/login"}
      className="mt-8 inline-block text-[13px] font-semibold text-[#147f73] hover:underline"
    >
      {isLogin
        ? "New to Gridline? Create an account"
        : "Already have an account? Sign in"}
    </Link>
  );
}
