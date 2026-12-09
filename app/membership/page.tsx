import Membership from "@/components/Membership";
import { generateMetadata } from "@/lib/seo";

export const metadata = generateMetadata(
  "Membership — Join RMA Federation",
  "Join the World Real Martial Art Federation. Nine membership levels, from entry registration to international competition, for athletes, coaches, referees, academies and branches.",
  "انضم إلى الاتحاد الدولى لفن القتال الواقعى. تسع باقات عضوية، من مستوى الانضمام لحد المنافسة الدولية، للرياضيين والمدربين والحكام والمراكز والفروع.",
  undefined, "/membership"
);

export default function MembershipPage() {
  return <Membership />;
}
