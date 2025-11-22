
import figlet from "figlet";

export function generateASCII(nomeAplicacao: string): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!nomeAplicacao || typeof nomeAplicacao !== "string") {
      reject("Nome da aplicação não é válido");
      return;
    }

    figlet.text(nomeAplicacao, (err, data) => {
      if (err || !data) {
        reject("Erro ao gerar arte ASCII");
        return;
      }
      resolve(data);
    });
  });
}