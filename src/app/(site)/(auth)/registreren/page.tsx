import { permanentRedirect } from "next/navigation";

// Zelf aanmelden kan niet: een coach nodigt deelnemers uit. Oude links gaan naar kennismaken.
export default function Registreren() {
  permanentRedirect("/contact");
}
