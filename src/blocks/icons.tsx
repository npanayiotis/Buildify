import { createElement } from "react";
import * as lucide from "lucide";

/**
 * Hook-free icons built from Lucide's raw SVG data.
 * (lucide-react uses React context, which isn't available when pages are rendered to static HTML.)
 */
export type SvgIcon = (props: { className?: string; "aria-hidden"?: boolean }) => React.ReactElement;

function make(node: lucide.IconNode): SvgIcon {
  return function Icon({ className }) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden
      >
        {node.map(([tag, attrs], i) => createElement(tag, { key: i, ...attrs }))}
      </svg>
    );
  };
}

export const Activity = make(lucide.Activity);
export const Aperture = make(lucide.Aperture);
export const ArrowRight = make(lucide.ArrowRight);
export const Award = make(lucide.Award);
export const Baby = make(lucide.Baby);
export const Bike = make(lucide.Bike);
export const Briefcase = make(lucide.Briefcase);
export const Building2 = make(lucide.Building2);
export const CakeSlice = make(lucide.CakeSlice);
export const Calendar = make(lucide.Calendar);
export const Camera = make(lucide.Camera);
export const Car = make(lucide.Car);
export const Check = make(lucide.Check);
export const ChefHat = make(lucide.ChefHat);
export const Clock = make(lucide.Clock);
export const Coffee = make(lucide.Coffee);
export const Dumbbell = make(lucide.Dumbbell);
export const FileText = make(lucide.FileText);
export const Film = make(lucide.Film);
export const Flame = make(lucide.Flame);
export const Gavel = make(lucide.Gavel);
export const Globe = make(lucide.Globe);
export const Handshake = make(lucide.Handshake);
export const Heart = make(lucide.Heart);
export const HeartPulse = make(lucide.HeartPulse);
export const Landmark = make(lucide.Landmark);
export const Leaf = make(lucide.Leaf);
export const Lightbulb = make(lucide.Lightbulb);
export const Mail = make(lucide.Mail);
export const MapPin = make(lucide.MapPin);
export const Menu = make(lucide.Menu);
export const Microscope = make(lucide.Microscope);
export const Music = make(lucide.Music);
export const Palette = make(lucide.Palette);
export const PenTool = make(lucide.PenTool);
export const Phone = make(lucide.Phone);
export const Pill = make(lucide.Pill);
export const Pizza = make(lucide.Pizza);
export const Rocket = make(lucide.Rocket);
export const Salad = make(lucide.Salad);
export const Scale = make(lucide.Scale);
export const Shield = make(lucide.Shield);
export const ShieldCheck = make(lucide.ShieldCheck);
export const Smile = make(lucide.Smile);
export const Sparkles = make(lucide.Sparkles);
export const Star = make(lucide.Star);
export const Stethoscope = make(lucide.Stethoscope);
export const Syringe = make(lucide.Syringe);
export const Target = make(lucide.Target);
export const Timer = make(lucide.Timer);
export const TrendingUp = make(lucide.TrendingUp);
export const Truck = make(lucide.Truck);
export const Users = make(lucide.Users);
export const UtensilsCrossed = make(lucide.UtensilsCrossed);
export const Wifi = make(lucide.Wifi);
export const Wine = make(lucide.Wine);
export const Zap = make(lucide.Zap);
export const Scissors = make(lucide.Scissors);
export const BedDouble = make(lucide.BedDouble);
export const House = make(lucide.House);
export const Hammer = make(lucide.Hammer);
export const Wrench = make(lucide.Wrench);
export const ShoppingBag = make(lucide.ShoppingBag);
export const GraduationCap = make(lucide.GraduationCap);
export const BookOpen = make(lucide.BookOpen);
export const KeyRound = make(lucide.KeyRound);
export const Waves = make(lucide.Waves);
export const Sun = make(lucide.Sun);
export const Gift = make(lucide.Gift);
export const Package = make(lucide.Package);
export const HardHat = make(lucide.HardHat);
export const Ruler = make(lucide.Ruler);
export const Paintbrush = make(lucide.Paintbrush);
export const Sofa = make(lucide.Sofa);
export const Bath = make(lucide.Bath);
export const Plane = make(lucide.Plane);
export const Croissant = make(lucide.Croissant);
export const Flower2 = make(lucide.Flower2);
export const Gem = make(lucide.Gem);
export const CreditCard = make(lucide.CreditCard);
export const RotateCcw = make(lucide.RotateCcw);
export const Trees = make(lucide.Trees);
export const Mountain = make(lucide.Mountain);
export const Calculator = make(lucide.Calculator);
export const Languages = make(lucide.Languages);
export const Laptop = make(lucide.Laptop);
