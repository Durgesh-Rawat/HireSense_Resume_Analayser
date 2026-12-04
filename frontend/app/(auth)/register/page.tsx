import { redirect } from "next/navigation";

/** In this phase only recruiters register; the candidate flow arrives in the next phase. */
export default function RegisterPage() {
  redirect("/register/recruiter");
}
