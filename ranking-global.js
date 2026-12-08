import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getFirestore, collection, addDoc, getDocs, query, where, orderBy, limit } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyBjNkknnEZg1bIYvVk9X3fGR_TLBfHUxgo",
    authDomain: "idjogos-b647d.firebaseapp.com",
    projectId: "idjogos-b647d",
    storageBucket: "idjogos-b647d.firebasestorage.app",
    messagingSenderId: "971075607281",
    appId: "1:971075607281:web:17dcf5e64bab2c2638a750"
  };
  
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export async function buscarTop10(jogo) {
    try {
        const q = query(
            collection(db, "pontuacoes"),
            where("jogo", "==", jogo),
            orderBy("pontos", "desc"),
            limit(10)
        );
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => doc.data());
    } catch (erro) {
        console.error("Erro ao carregar ranking:", erro);
        return [];
    }
}

export async function registrarPontuacaoGlobal(jogo, pontos, callbackAtualizar) {
    if (pontos <= 0) return;

    const top10Atual = await buscarTop10(jogo);

    if (top10Atual.length < 10 || pontos > top10Atual[top10Atual.length - 1].pontos) {
        setTimeout(async () => {
            const nome = prompt(`🏆 RECORDE GLOBAL!\nVocê fez ${pontos} pontos e entrou no Top 10 mundial!\nDigite seu nome:`);
            if (nome && nome.trim() !== "") {
                const hoje = new Date().toLocaleDateString("pt-BR");
                await addDoc(collection(db, "pontuacoes"), {
                    jogo: jogo,
                    nome: nome.trim().slice(0, 15),
                    pontos: pontos,
                    data: hoje,
                    criadoEm: Date.now()
                });
                if (callbackAtualizar) await callbackAtualizar();
            }
        }, 150);
    }
}