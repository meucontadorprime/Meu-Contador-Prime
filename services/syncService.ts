
import { Transaction } from "../types";

// Nota: Para uma implementação real com Google Sheets, o usuário configuraria um Google Apps Script 
// que recebe POST e retorna JSON. Aqui simulamos essa ponte unificada.

export const syncTransaction = async (transaction: Transaction, sheetsUrl: string): Promise<boolean> => {
  if (!sheetsUrl) return true; // Se não houver URL, salva apenas localmente

  try {
    // Exemplo de como seria a chamada para um backend/sheets unificado
    /*
    const response = await fetch(sheetsUrl, {
      method: 'POST',
      body: JSON.stringify(transaction),
      headers: { 'Content-Type': 'application/json' }
    });
    return response.ok;
    */
    console.log("Sincronizando com Sheets:", transaction);
    return true;
  } catch (error) {
    console.error("Erro na sincronização:", error);
    return false;
  }
};

export const requestNotificationPermission = async () => {
  if (!("Notification" in window)) return false;
  const permission = await Notification.requestPermission();
  return permission === "granted";
};

export const notifyPartnerUpdate = (description: string, amount: number) => {
  if (Notification.permission === "granted") {
    new Notification("Finanças em Par", {
      body: `Nova transação: ${description} - R$ ${amount.toFixed(2)}`,
      icon: "https://cdn-icons-png.flaticon.com/512/2845/2845867.png"
    });
  }
};
