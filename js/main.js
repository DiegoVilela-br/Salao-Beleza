// Animação de entrada: seções surgem ao rolar
const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
            entrada.target.classList.add('visivel');
            observador.unobserve(entrada.target);
        }
    });
}, { threshold: 0.15 });

document.querySelectorAll('.revelar').forEach((elemento) => observador.observe(elemento));

// Agendamento em etapas
let passoAtual = 1;
let servicoEscolhido = '';
let horarioEscolhido = '';

const progresso = document.getElementById('progresso');
const botaoVoltar = document.getElementById('voltar');
const botaoContinuar = document.getElementById('continuar');
const campoDia = document.getElementById('dia');
const campoNome = document.getElementById('nome');
const resumo = document.getElementById('resumo');
campoDia.min = new Date().toISOString().split('T')[0];

function ligarOpcoes(idGrupo, guardar) {
    const botoes = document.querySelectorAll('#' + idGrupo + ' .opcao');
    botoes.forEach((botao) => {
        botao.addEventListener('click', () => {
            botoes.forEach((b) => b.classList.remove('selecionada'));
            botao.classList.add('selecionada');
            guardar(botao.textContent.trim());
        });
    });
}

ligarOpcoes('opcoes-servico', (valor) => { servicoEscolhido = valor; });
ligarOpcoes('opcoes-horario', (valor) => { horarioEscolhido = valor; });

function mostrarPasso(numero) {
    passoAtual = numero;
    document.querySelectorAll('.passo').forEach((passo) => {
        passo.classList.toggle('ativo', Number(passo.dataset.passo) === numero);
    });
    progresso.textContent = 'Passo ' + numero + ' de 3';
    botaoVoltar.hidden = numero === 1;
    botaoContinuar.textContent = numero === 3 ? 'Confirmar pelo WhatsApp' : 'Continuar';
    if (numero === 3) {
        const [ano, mes, dia] = campoDia.value.split('-');
        resumo.textContent = servicoEscolhido + ' · ' + dia + '/' + mes + '/' + ano + ' às ' + horarioEscolhido;
    }
}

botaoContinuar.addEventListener('click', () => {
    if (passoAtual === 1 && !servicoEscolhido) {
        alert('Escolha um serviço para continuar.');
        return;
    }
    if (passoAtual === 2 && (!campoDia.value || !horarioEscolhido)) {
        alert('Escolha o dia e o horário para continuar.');
        return;
    }
    if (passoAtual === 2) {
    const [ano, mes, dia] = campoDia.value.split('-').map(Number);
    const [hora, minuto] = horarioEscolhido.split(':').map(Number);
    const quando = new Date(ano, mes - 1, dia, hora, minuto);
    if (quando.getDay() === 0) {
        alert('O salão não abre aos domingos. Escolha outro dia.');
        return;
    }
    const limite = new Date(Date.now() + 2 * 60 * 60 * 1000);
    if (quando < limite) {
        alert('Agende com pelo menos 2 horas de antecedência, por favor.');
        return;
    }
}
    if (passoAtual === 3) {
        if (!campoNome.value.trim()) {
            alert('Digite seu nome para confirmar.');
            return;
        }
        const [ano, mes, dia] = campoDia.value.split('-');
        const mensagem = 'Olá! Sou ' + campoNome.value.trim() +
            ' e quero agendar ' + servicoEscolhido +
            ' no dia ' + dia + '/' + mes + '/' + ano +
            ' às ' + horarioEscolhido + '.';
        alert('Demonstração — num site real, esta mensagem abriria no WhatsApp do salão:\n\n' + mensagem);
        return;
    }
    mostrarPasso(passoAtual + 1);
});

botaoVoltar.addEventListener('click', () => mostrarPasso(passoAtual - 1));

// Aviso de aberto/fechado conforme o horário do aparelho
(function () {
    const agora = new Date();
    const diaSemana = agora.getDay(); // 0 = domingo, 6 = sábado
    const hora = agora.getHours() + agora.getMinutes() / 60;
    let aberto = false;
    if (diaSemana >= 1 && diaSemana <= 5) aberto = hora >= 9 && hora < 19;
    if (diaSemana === 6) aberto = hora >= 9 && hora < 17;
    const status = document.getElementById('status-horario');
    status.textContent = aberto ? '● Aberto agora' : '● Fechado no momento';
    status.classList.add(aberto ? 'aberto' : 'fechado');
})();

// Mapa dorme até tocar, para não prender a rolagem da página
document.getElementById('mapa-acordar').addEventListener('click', function () {
    document.getElementById('mapa-caixa').classList.add('acordado');
    this.remove();
});

// Botão flutuante de WhatsApp (demonstração, sem número real)
document.getElementById('whatsapp').addEventListener('click', () => {
    alert('Demonstração — num site real, este botão abriria o WhatsApp do salão.');
});

// Botão de compartilhar
document.getElementById('compartilhar').addEventListener('click', async () => {
    const dados = {
        title: 'Lume Estética',
        text: 'Cabelo, unhas e estética em Carapicuíba. Agende seu horário!',
        url: location.href
    };
    if (navigator.share) {
        try { await navigator.share(dados); } catch (e) { /* pessoa cancelou */ }
    } else {
        await navigator.clipboard.writeText(dados.url);
        alert('Link copiado!');
    }
});

// Instagram (demonstração, sem perfil real)
document.getElementById('instagram').addEventListener('click', () => {
    alert('Demonstração — num site real, este botão abriria o Instagram do salão.');
});