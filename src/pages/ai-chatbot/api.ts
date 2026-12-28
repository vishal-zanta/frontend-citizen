import axios from "axios";
const baseURL = String(import.meta.env.VITE_BASE_URL).replace("/v1", "");

export const sendChatMsg = async (payload: any) => {
  return axios.post(baseURL + "/chat/send", payload);
};

export const getWelcomeMenu = async () => {
  const { data } = await axios.get(baseURL + "/chat/welcome");
  return data?.data || data;
};

export const getChatHistory = async (sessionId: any) => {
  const { data } = await axios.get(baseURL + `/chat/history/${sessionId}`);
  return data?.data || data;
};

export const rateChatMessage = async ({
  messageId,
  helpful,
}: {
  messageId: string;
  helpful: boolean;
}) => {
  return axios.post(baseURL + `/chat/messages/${messageId}/rate`, {
    helpful,
  });
};

export const retryChatMessage = async (messageId: string) => {
  return axios.post(baseURL + `/chat/messages/${messageId}/retry`);
};
