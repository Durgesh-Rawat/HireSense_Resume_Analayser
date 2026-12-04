import { ENDPOINTS } from "@/constants/endpoints";
import { http } from "./api";

export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export const publicService = {
  async sendContactMessage(payload: ContactPayload): Promise<void> {
    await http.post(ENDPOINTS.public.contact, payload);
  },
};
