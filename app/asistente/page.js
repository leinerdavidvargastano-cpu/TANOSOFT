// El chat se mudó a /chat. Esta página solo lleva allá a quien tenga guardada la dirección vieja.
import { redirect } from "next/navigation";

export default function PaginaAsistente() {
  redirect("/chat");
}
