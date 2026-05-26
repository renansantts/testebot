import 'dotenv/config'
import mercadopago from 'mercadopago'
import express from 'express'
import { Telegraf, Markup } from 'telegraf'
import fs from 'fs'

const BOT_TOKEN = process.env.BOT_TOKEN
const ADMIN_ID = String(process.env.ADMIN_ID || '')
const MP_ACCESS_TOKEN = process.env.MP_ACCESS_TOKEN
const PORT = process.env.PORT || 3000

if (!BOT_TOKEN) {
  console.error('ERRO: coloque o BOT_TOKEN no arquivo .env')
  process.exit(1)
}

const bot = new Telegraf(BOT_TOKEN)
const app = express()
app.use(express.json())

const DB_FILE = './database.json'

function loadDB() {
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'))
}

function saveDB(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2))
}

function getUser(db, telegramId) {
  const id = String(telegramId)
  if (!db.users[id]) {
    db.users[id] = {
      id,
      balance: 0,
      purchases: []
    }
    saveDB(db)
  }
  return db.users[id]
}

function money(value) {
  return `R$ ${Number(value).toFixed(2).replace('.', ',')}`
}

function isAdmin(ctx) {
  return String(ctx.from.id) === ADMIN_ID
}

function mainMenu() {
  return {
    reply_markup: {
      inline_keyboard: [
        [{ text: '🎬 MENU PRINCIPAL', callback_data: 'catalogo' }],
        [
          { text: '👤 PERFIL', callback_data: 'perfil' },
          { text: '💰 ADICIONAR SALDO', callback_data: 'saldo' }
        ],
        [{ text: '🏆 RANKING', callback_data: 'ranking' }],
        [
          { text: '👨‍💼 SUPORTE', callback_data: 'suporte' },
          { text: '📍 ALUGAR BOT', callback_data: 'alugar' }
        ],
        [
          { text: '🔎 PESQUISAR SERVIÇO', switch_inline_query_current_chat: '' }
        ]
      ]
    }
  }
}

bot.start(async (ctx) => {
  const db = loadDB()
  const user = getUser(db, ctx.from.id)

  return ctx.replyWithPhoto(
    'https://i.ibb.co/W4qwybsF/perfil.jpg',
    {
      caption: `
😍 Bem-vindo à melhor loja de streamings do Telegram! ✨
🎬 Logins rápidos, seguros e pelo melhor preço!

‼️ Não encontrou o login que procura?
Entre em contato com nosso suporte, estamos à disposição para te ajudar! 😊

⏳ Suporte disponível de 24h a 48h! 🕐

📘 Seus Dados:
🆔 ID: ${ctx.from.id}
💰 Saldo Atual: ${money(user.balance)}
🏆 Bônus De Indicação: R$ 0,00
`,
      ...mainMenu()
    }
  )
})
bot.action('inicio', async (ctx) => {
  console.log('CLICOU EM INICIO')
  const db = loadDB()
  const user = getUser(db, ctx.from.id)

  await ctx.answerCbQuery()

  return ctx.replyWithPhoto(
    'https://i.ibb.co/W4qwybsF/perfil.jpg',
    {
      caption: `
😍 Bem-vindo à melhor loja de streamings do Telegram! ✨
🎬 Logins rápidos, seguros e pelo melhor preço!

❗ Não encontrou o login que procura?
Entre em contato com nosso suporte, estamos à disposição para te ajudar! 😊

⏳ Suporte disponível de 24h a 48h! 🕐

📘 Seus Dados:
🆔 ID: ${ctx.from.id}
💰 Saldo Atual: ${money(user.balance)}
🏆 Bônus De Indicação: R$ 0,00
`,
      ...mainMenu()
    }
  )
})

bot.action('menu', async (ctx) => {
    await ctx.answerCbQuery()

    return ctx.reply(
`📦 Menu Principal

🛒 Escolha uma opção abaixo:`,

catalogoMenu()
    )
})

bot.action('perfil_antigo1', async (ctx) => {
  await ctx.answerCbQuery()

  const db = loadDB()
  const user = getUser(db, ctx.from.id)

  ctx.reply(`
👤 Seu Perfil

🆔 ID: ${ctx.from.id}
💰 Saldo Atual: ${money(user.balance)}
🏆 Bônus De Indicação: R$ 0,00
`)
})

bot.action('suporte', async (ctx) => {
await ctx.answerCbQuery()

ctx.reply(`
🧑‍💼 SUPORTE RS STREAMING

⏰ Atendimento: 24H até 48H

📲 Entre no Grupo:
https://chat.whatsapp.com/IuOQb614sFoEuPW6CNz6wX
`)
})
bot.action('bonus_diario', async (ctx) => {

const db = loadDB()
const user = getUser(db, ctx.from.id)
const hoje = new Date().toDateString()

if (
user.lastPurchaseDate !== hoje ||
user.lastRechargeDate !== hoje
) {
return ctx.answerCbQuery(
'❌ Você ainda não cumpriu as tarefas de hoje:\n\n❌ Fazer pelo menos 1 compra no dia.\n❌ Fazer pelo menos 1 recarga no dia.',
{
show_alert: true
}
)
}

  user.balance += 1
  user.lastBonus = hoje

  saveDB(db)

  ctx.reply(`
✅ Bônus diário resgatado!

💰 Você ganhou R$1,00
💵 Saldo atual: ${money(user.balance)}
`)
})
function adminMenu() {
  return {
    reply_markup: {
      keyboard: [
        ['📦 Adicionar Produto'],
        ['📥 Adicionar Estoque'],
        ['🎁 Adicionar Combo'],
        ['➕ Estoque Combo'],
        ['📋 Listar Combos'],
        ['🗑 Remover Combo'],
        ['🛒 Meus Pedidos / Vendas'],
        ['📋 Listar Produtos'],
        ['✏️ Editar Produto'],
        ['🗑 Remover Produto'],
        ['💰 Adicionar Saldo Manual'],
        ['👤 Ver Clientes'],
        ['👥 Afiliados'],
        ['📢 Enviar Aviso'],
        ['🎁 Gift Card'],
        ['📊 Estatísticas'],
        ['⚙️ Configurações'],
        ['🔙 Voltar']
      ],
      resize_keyboard: true
    }
  }
}

bot.command('menu', (ctx) => {
  
  const db = loadDB()
  const user = getUser(db, ctx.from.id)

ctx.reply(`🏠 Menu principal\n💰 Saldo: ${money(user.balance)}`, catalogoMenu())
})

bot.command('buscar', async (ctx) => {
  await ctx.reply('🔎 Digite o nome do aplicativo que deseja procurar.')
})

bot.command('pix', async (ctx) => {
  ctx.reply('💸 Informe o valor que deseja adicionar.')
})

bot.command('afiliados', async (ctx) => {
  ctx.reply(`
👥 Sistema de Afiliados

🔗 Compartilhe seu link e ganhe comissão nas compras realizadas.

💰 Comissão: 35%
`)
})

bot.command('historico', async (ctx) => {
  ctx.reply('🛒 Seu histórico de compras aparecerá aqui.')
})

bot.command('alertas', async (ctx) => {
  ctx.reply('🚨 Nenhum alerta disponível no momento.')
})

bot.command('id', async (ctx) => {
  const db = loadDB()
  const user = getUser(db, ctx.from.id)

  ctx.reply(`
🪪 Seu Perfil

🆔 ID: ${ctx.from.id}
💰 Saldo Atual: ${money(user.balance)}
🏆 Bônus De Indicação: R$ 0,00
`)
})

bot.command('ranking', async (ctx) => {
  await ctx.reply('📊 Selecione o tipo de ranking que deseja visualizar:', {
    reply_markup: {
      inline_keyboard: [
        [
          { text: '🟢 Top Saldo', callback_data: 'rank_saldo' },
          { text: '🟢 Top Depósitos', callback_data: 'rank_depositos' }
        ],
        [
          { text: '🟢 Recargas (30d)', callback_data: 'rank_recargas' },
          { text: '🟢 Vendas (30d)', callback_data: 'rank_vendas' }
        ],
        [
          { text: '🟢 Compras (30d)', callback_data: 'rank_compras' },
          { text: '🟢 Mais Ativos', callback_data: 'rank_ativos' }
        ],
        [
          { text: '🟢 Média de Compra', callback_data: 'rank_media' }
        ],
        [
          { text: '⬅️ Voltar', callback_data: 'inicio' }
        ]
      ]
    }
  })
})
bot.command('adm', (ctx) => {
  if (String(ctx.from.id) !== ADMIN_ID) {
    return ctx.reply(`❌ Você não tem permissão.\n\nSeu ID é: ${ctx.from.id}`)
  }

  ctx.reply(`
👑 PAINEL ADMIN

📦 Adicionar Produto
📥 Adicionar Estoque
🎁 Adicionar Combo
➕ Estoque Combo
📋 Listar Combos
🗑 Remover Combo
🛒 Meus Pedidos / Vendas
📋 Listar Produtos
✏️ Editar Produto
🗑 Remover Produto
💰 Adicionar Saldo Manual
👤 Ver Clientes
👥 Afiliados

📢 Enviar Aviso
🎁 Gift Card
📊 Estatísticas
⚙️ Configurações
`, adminMenu())
})

bot.command('admin', (ctx) => {
    if (String(ctx.from.id) !== ADMIN_ID) {
        return ctx.reply(`❌ Você não tem permissão.\n\nSeu ID é: ${ctx.from.id}`)
    }

ctx.reply(
'👑 PAINEL ADMIN\n\nEscolha uma opção abaixo:',
{
        reply_markup: {
            keyboard: [
                ['📦 Adicionar Produto'],
                ['📥 Adicionar Estoque'],
                ['🎁 Adicionar Combo'],
                ['➕ Estoque Combo'],
                ['📋 Listar Combos'],
                ['🗑 Remover Combo'],
                ['🛒 Meus Pedidos / Vendas'],
                ['📋 Listar Produtos'],
                ['✏️ Editar Produto'],
                ['🗑 Remover Produto'],
                ['💰 Adicionar Saldo Manual'],
                ['👤 Ver Clientes'],
                ['👥 Afiliados'],
                ['📢 Enviar Aviso'],
                ['🎁 Gift Card'],
                ['📊 Estatísticas'],
                ['⚙️ Configurações'],
                ['🔙 Voltar']
            ],
            resize_keyboard: true
        }
    })
})


bot.command('estoque', (ctx) => {
  if (!isAdmin(ctx)) return ctx.reply('❌ Sem permissão.')

  const db = loadDB()
  const texto = ctx.message.text.replace('/estoque', '').trim()
  const linhas = texto.split('\n').filter(l => l.trim())

  if (linhas.length === 0) {
    return ctx.reply(
`❌ Use assim:

/estoque Nome do Produto|Email|Senha|Tela|PIN

Exemplo:
/estoque Netflix Premium|email@gmail.com|senha123|TELA 1|PIN 2222`
    )
  }

  let adicionados = 0
  let produtoNome = ''

  for (const linha of linhas) {
    const [nome, email, senha, tela, pin] = linha.split('|')

    if (!nome || !email || !senha || !tela || !pin) continue

  const produto = db.products.find(p =>
  p.name.toLowerCase().trim() === nome.toLowerCase().trim()
)

if (!produto.stock) {
  produto.stock = []
}

if (!produto) continue

    produto.stock.push({
      email: email.trim(),
      senha: senha.trim(),
      tela: tela.trim(),
      pin: pin.trim()
    })

    produtoNome = produto.name
    adicionados++
  }

  saveDB(db)

  ctx.reply(
`✅ ESTOQUE ADICIONADO

📦 Produto: ${produtoNome || 'Não encontrado'}
📥 Adicionados agora: ${adicionados}`
  )
})
// =================================
// ADICIONAR COMBO
// =================================

bot.hears('🎁 Adicionar Combo', (ctx) => {
if (!isAdmin(ctx)) return ctx.reply('❌ Sem permissão.')

ctx.reply(`
🎁 ENVIE:

/addcombo Nome|Valor

Exemplo:
/addcombo Netflix + Disney+|18
`)
})

bot.command('addcombo', (ctx) => {
if (!isAdmin(ctx)) return ctx.reply('❌ Sem permissão.')

const db = loadDB()

if (!db.combos) {
db.combos = []
}

const text = ctx.message.text.replace('/addcombo', '').trim()

const parts = text.split('|')

if (parts.length < 2) {
return ctx.reply('❌ Use: /addcombo Nome|Valor')
}

const nome = parts[0].trim()
const valor = Number(parts[1].replace(',', '.'))

if (!nome || !valor) {
return ctx.reply('❌ Dados inválidos.')
}

const combo = {
id: Date.now().toString(),
name: nome,
price: valor,
stock: []
}

db.combos.push(combo)

saveDB(db)

ctx.reply(`
✅ COMBO ADICIONADO

🆔 ID: ${combo.id}
📦 Combo: ${combo.name}
💰 Valor: ${money(combo.price)}
📥 Estoque: ${combo.stock.length}
`)
})

// =================================
// ESTOQUE DE COMBO
// =================================

bot.hears('➕ Estoque Combo', (ctx) => {
if (!isAdmin(ctx)) return ctx.reply('❌ Sem permissão.')

ctx.reply(`
➕ ENVIE:

/estoquecombo ID|LOGIN

Exemplo:
/estoquecombo 123456|Netflix: email@gmail.com senha123
`)
})

bot.command('estoquecombo', (ctx) => {
if (!isAdmin(ctx)) return ctx.reply('❌ Sem permissão.')

const db = loadDB()

const text = ctx.message.text.replace('/estoquecombo', '').trim()

const parts = text.split('|')

if (parts.length < 2) {
return ctx.reply('❌ Use: /estoquecombo ID|LOGIN')
}

const id = parts[0].trim()
const login = parts.slice(1).join('|').trim()

const combo = db.combos.find(c => c.id == id)

if (!combo) {
return ctx.reply('❌ Combo não encontrado.')
}

combo.stock.push(login)

saveDB(db)

ctx.reply(`
✅ ESTOQUE ADICIONADO

📦 Combo: ${combo.name}
📥 Estoque atual: ${combo.stock.length}
`)
})

// =================================
// LISTAR COMBOS
// =================================

bot.hears('📋 Listar Combos', (ctx) => {
if (!isAdmin(ctx)) return ctx.reply('❌ Sem permissão.')

const db = loadDB()

if (!db.combos || db.combos.length <= 0) {
return ctx.reply('❌ Nenhum combo cadastrado.')
}

let texto = '🎁 COMBOS CADASTRADOS\n\n'

db.combos.forEach(combo => {
texto += `
🆔 ${combo.id}
📦 ${combo.name}
💰 ${money(combo.price)}
📥 Estoque: ${combo.stock.length}

`
})

ctx.reply(texto)
})

// =================================
// REMOVER COMBO
// =================================

bot.hears('🗑 Remover Combo', (ctx) => {
if (!isAdmin(ctx)) return ctx.reply('❌ Sem permissão.')

ctx.reply(`
🗑 ENVIE:

/removercombo ID

Exemplo:
/removercombo 123456
`)
})

bot.command('removercombo', (ctx) => {
if (!isAdmin(ctx)) return ctx.reply('❌ Sem permissão.')

const db = loadDB()

const text = ctx.message.text.replace('/removercombo', '').trim()

if (!text) {
return ctx.reply('❌ Informe o ID.')
}

const index = db.combos.findIndex(c => c.id == text)

if (index < 0) {
return ctx.reply('❌ Combo não encontrado.')
}

const removido = db.combos[index]

db.combos.splice(index, 1)

saveDB(db)

ctx.reply(`
✅ COMBO REMOVIDO

📦 ${removido.name}
`)
})

bot.hears('📦 Adicionar Produto', (ctx) => {
  if (!isAdmin(ctx)) return ctx.reply('❌ Sem permissão.')

  ctx.reply(`
📦 ENVIE:

/addproduto Nome|Valor

Exemplo:
/addproduto Netflix Premium|15
`)
})
bot.command('addproduto', (ctx) => {
  if (!isAdmin(ctx)) return ctx.reply('❌ Sem permissão.')

  const db = loadDB()
  if (!db.products) db.products = []

  const text = ctx.message.text.replace('/addproduto', '').trim()
  const partes = text.split('|')

  if (partes.length < 2) {
    return ctx.reply('❌ Use: /addproduto Nome|Valor')
  }

  const nome = partes[0].trim()
  const valor = Number(partes[1].replace(',', '.'))

  if (!nome || !valor) {
    return ctx.reply('❌ Dados inválidos.')
  }

  const produto = {
    id: Date.now().toString(),
    name: nome,
    price: valor,
    stock: []
  }

  db.products.push(produto)
  saveDB(db)

  ctx.reply(`
✅ PRODUTO ADICIONADO

📦 Nome: ${produto.name}
💰 Valor: R$ ${produto.price.toFixed(2)}
🆔 ID: ${produto.id}
`)
})
// 📥 DICIONAR ESTOQUE
bot.hears('📥 Adicionar Estoque', (ctx) => {
  if (!isAdmin(ctx)) return ctx.reply('❌ Sem permissão.')

  ctx.reply(`
📥 Para adicionar estoque:

/estoque Nome do Produto|Email|Senha|Tela|PIN

Exemplo:
/estoque Netflix Premium|email@gmail.com|senha123|Tela 1|2222

Pode adicionar vários de uma vez, um por linha.
`)
})

bot.command('estoque', (ctx) => {
  if (!isAdmin(ctx)) return ctx.reply('❌ Sem permissão.')

  const db = loadDB()
  const text = ctx.message.text.replace('/estoque', '').trim()
  const [id, email, senha, tela, pin] = text.split('|')

  if (!id || !email || !senha) {
    return ctx.reply('❌ Use: /estoque ID|Email|Senha|Tela|PIN')
  }

const produto = db.products.find(p =>
  p.name.toLowerCase().trim() === nome.toLowerCase().trim()
)

if (!produto) {
  return ctx.reply(`❌ Produto não encontrado: ${nome}`)
}

if (!produto.stock) {
  produto.stock = []
}

produto.stock.push({
  email: email.trim(),
  senha: senha.trim(),
  tela: tela.trim(),
  pin: pin.trim()
})

  saveDB(db)

  ctx.reply(`
✅ ESTOQUE ADICIONADO

📦 Produto: ${produto.name}
📥 Estoque atual: ${produto.stock.length}
`)
})
// ================================
// ADICIONAR COMBO
// ================================

bot.hears('🎁 Adicionar Combo', (ctx) => {
if (!isAdmin(ctx)) return ctx.reply('❌ Sem permissão.')

ctx.reply(`
🎁 ENVIE:

/addcombo Nome|Valor

Exemplo:
/addcombo Netflix + Disney|18
`)
})

bot.command('addcombo', (ctx) => {
if (!isAdmin(ctx)) return ctx.reply('❌ Sem permissão.')

const db = loadDB()

if (!db.combos) {
db.combos = []
}

const text = ctx.message.text.replace('/addcombo', '').trim()

const partes = text.split('|')

if (partes.length < 2) {
return ctx.reply('❌ Use: /addcombo Nome|Valor')
}

const nome = partes[0].trim()
const valor = Number(partes[1].replace(',', '.'))

if (!nome || !valor) {
return ctx.reply('❌ Dados inválidos.')
}

const combo = {
id: Date.now().toString(),
name: nome,
price: valor,
stock: []
}

db.combos.push(combo)

saveDB(db)

ctx.reply(`
✅ COMBO ADICIONADO

🆔 ID: ${combo.id}
📦 Nome: ${combo.name}
💰 Valor: R$ ${combo.price}
`)
})

// ================================
// ESTOQUE COMBO
// ================================

bot.hears('➕ Estoque Combo', (ctx) => {
if (!isAdmin(ctx)) return ctx.reply('❌ Sem permissão.')

ctx.reply(`
➕ ENVIE:

/estoquecombo ID|LOGIN

Exemplo:
/estoquecombo 123456|Netflix: email@gmail.com senha123
`)
})

bot.command('estoquecombo', (ctx) => {
if (!isAdmin(ctx)) return ctx.reply('❌ Sem permissão.')

const db = loadDB()

const text = ctx.message.text.replace('/estoquecombo', '').trim()

const partes = text.split('|')

if (partes.length < 2) {
return ctx.reply('❌ Use: /estoquecombo ID|LOGIN')
}

const id = partes[0].trim()
const login = partes.slice(1).join('|').trim()

const combo = db.combos.find(c => c.id === id)

if (!combo) {
return ctx.reply('❌ Combo não encontrado.')
}

combo.stock.push(login)

saveDB(db)

ctx.reply(`
✅ ESTOQUE ADICIONADO

📦 Combo: ${combo.name}
📥 Estoque atual: ${combo.stock.length}
`)
})

// ================================
// LISTAR COMBOS
// ================================

bot.hears('📋 Listar Combos', (ctx) => {
if (!isAdmin(ctx)) return ctx.reply('❌ Sem permissão.')

const db = loadDB()

if (!db.combos || db.combos.length <= 0) {
return ctx.reply('❌ Nenhum combo cadastrado.')
}

let msg = '📋 COMBOS CADASTRADOS\n\n'

db.combos.forEach(combo => {
msg += `
🆔 ${combo.id}
📦 ${combo.name}
💰 R$ ${combo.price}
📥 Estoque: ${combo.stock.length}

`
})

ctx.reply(msg)
})

// ================================
// REMOVER COMBO
// ================================

bot.hears('🗑 Remover Combo', (ctx) => {
if (!isAdmin(ctx)) return ctx.reply('❌ Sem permissão.')

ctx.reply(`
🗑 ENVIE:

/removercombo ID

Exemplo:
/removercombo 123456
`)
})

bot.command('removercombo', (ctx) => {
if (!isAdmin(ctx)) return ctx.reply('❌ Sem permissão.')

const db = loadDB()

const id = ctx.message.text.replace('/removercombo', '').trim()

const index = db.combos.findIndex(c => c.id === id)

if (index === -1) {
return ctx.reply('❌ Combo não encontrado.')
}

const removido = db.combos[index]

db.combos.splice(index, 1)

saveDB(db)

ctx.reply(`
✅ COMBO REMOVIDO

📦 ${removido.name}
`)
})
// 🛒 MEUS PEDIDOS / VENDAS
bot.hears('🛒 Meus Pedidos / Vendas', (ctx) => {
  if (!isAdmin(ctx)) return ctx.reply('❌ Sem permissão.')

  const db = loadDB()
  if (!db.sales.length) return ctx.reply('❌ Nenhuma venda realizada ainda.')

  let texto = '🛒 VENDAS REALIZADAS:\n\n'

  db.sales.forEach((v, i) => {
    texto += `${i + 1}. ${v.product}\n`
    texto += `👤 Cliente: ${v.userId}\n`
    texto += `💰 Valor: ${money(v.price)}\n`
    texto += `📅 Data: ${v.date}\n\n`
  })

  ctx.reply(texto)
})

// 📋 LISTAR PRODUTOS
bot.hears('📋 Listar Produtos', (ctx) => {
const db = loadDB()

if (!db.products || db.products.length === 0) {
return ctx.reply('❌ Nenhum produto cadastrado.')
}

let msg = '📋 LISTA DE PRODUTOS\n\n'

db.products.forEach((p) => {
msg += `🆔 ID: ${p.id}\n`
msg += `📦 Produto: ${p.name}\n`
msg += `💰 Valor: ${money(p.price)}\n`
msg += `📦 Estoque: ${p.stock.length}\n\n`
})

ctx.reply(msg)
})

// ✏️ EDITAR PRODUTO
bot.hears('✏️ Editar Produto', (ctx) => {
  if (!isAdmin(ctx)) return ctx.reply('❌ Sem permissão.')

  ctx.reply(`
✏️ Para editar produto:

/editarproduto ID|Novo Nome|Novo Valor

Exemplo:
/editarproduto 123456|Disney Premium|12
`)
})

bot.command('editarproduto', (ctx) => {
  if (!isAdmin(ctx)) return ctx.reply('❌ Sem permissão.')

  const db = loadDB()
  const text = ctx.message.text.replace('/editarproduto', '').trim()
  const [id, name, priceText] = text.split('|')

  if (!id || !name || !priceText) {
    return ctx.reply('❌ Use: /editarproduto ID|Novo Nome|Novo Valor')
  }

  const produto = db.products.find((p, i) => p.id == id.trim() || String(i + 1) == id.trim())
  if (!produto) return ctx.reply('❌ Produto não encontrado.')

  produto.name = name.trim()
  produto.price = Number(priceText.replace(',', '.'))

  saveDB(db)

  ctx.reply(`✅ Produto editado: ${produto.name}`)
})

// 🗑 REMOVER PRODUTO
bot.hears('🗑 Remover Produto', (ctx) => {
  if (!isAdmin(ctx)) return ctx.reply('❌ Sem permissão.')

  ctx.reply(`
🗑 Para remover produto:

/removerproduto ID
`)
})

bot.command('removerproduto', (ctx) => {
  if (!isAdmin(ctx)) return ctx.reply('❌ Sem permissão.')

  const db = loadDB()
  const id = ctx.message.text.replace('/removerproduto', '').trim()

  const index = db.products.findIndex((p, i) => p.id == id || String(i + 1) == id)
  if (index === -1) return ctx.reply('❌ Produto não encontrado.')

  const removido = db.products.splice(index, 1)[0]
  saveDB(db)

  ctx.reply(`✅ Produto removido: ${removido.name}`)
})

// 💰 ADICIONAR SALDO MANUAL
bot.hears('💰 Adicionar Saldo Manual', (ctx) => {
  if (!isAdmin(ctx)) return ctx.reply('❌ Sem permissão.')

  ctx.reply(`
💰 Para adicionar saldo:

/saldo ID VALOR

Exemplo:
/saldo 123456789 20
`)
})

bot.command('saldo', (ctx) => {
  if (!isAdmin(ctx)) return ctx.reply('❌ Sem permissão.')

  const db = loadDB()
  const partes = ctx.message.text.split(' ')
  const userId = partes[1]
  const valor = Number((partes[2] || '').replace(',', '.'))

  if (!userId || !valor) return ctx.reply('❌ Use: /saldo ID VALOR')

  if (!db.users[userId]) db.users[userId] = { id: userId, balance: 0 }

  db.users[userId].balance += valor
  saveDB(db)

  ctx.reply(`✅ Saldo adicionado: ${money(valor)}`)
})

// 👤 VER CLIENTES
bot.hears('👤 Ver Clientes', (ctx) => {
  if (!isAdmin(ctx)) return ctx.reply('❌ Sem permissão.')

 const db = loadDB()
  const users = Object.values(db.users)

  if (!users.length) return ctx.reply('❌ Nenhum cliente cadastrado.')

  let texto = '👤 CLIENTES:\n\n'

  users.forEach((u, i) => {
    texto += `${i + 1}. ID: ${u.id}\n`
    texto += `💰 Saldo: ${money(u.balance || 0)}\n\n`
  })

  ctx.reply(texto)
})

// 👥 AFILIADOS
bot.hears('👥 Afiliados', (ctx) => {
  if (!isAdmin(ctx)) return ctx.reply('❌ Sem permissão.')

 const db = loadDB()

  ctx.reply(`
👥 SISTEMA DE AFILIADOS

👤 Clientes cadastrados: ${Object.keys(db.users).length}
💰 Comissão padrão: 35%
📌 Sistema base ativo.
`)
})

// 📢 ENVIAR AVISO
bot.hears('📢 Enviar Aviso', (ctx) => {
  if (!isAdmin(ctx)) return ctx.reply('❌ Sem permissão.')

  ctx.reply(`
📢 Para enviar aviso:

/aviso Sua mensagem aqui
`)
})

bot.command('aviso', async (ctx) => {
  if (!isAdmin(ctx)) return ctx.reply('❌ Sem permissão.')

  const db = loadDB()
  const mensagem = ctx.message.text.replace('/aviso', '').trim()

  if (!mensagem) return ctx.reply('❌ Use: /aviso Sua mensagem')

  let enviados = 0

  for (const id of Object.keys(db.users)) {
    try {
      await ctx.telegram.sendMessage(id, `📢 AVISO DA LOJA\n\n${mensagem}`)
      enviados++
    } catch (e) {}
  }

  ctx.reply(`✅ Aviso enviado para ${enviados} cliente(s).`)
})

// 🎁 GIFT CARD
bot.command('resgatar', (ctx) => {
const db = loadDB()

const codigo = ctx.message.text
.replace('/resgatar', '')
.trim()
.toUpperCase()

const gift = db.gifts.find(g => g.code === codigo)

if (!gift) return ctx.reply('❌ Gift Card inválido.')
if (gift.used) return ctx.reply('❌ Esse Gift Card já foi usado.')

const userId = String(ctx.from.id)
if (!db.users[userId]) {
  db.users[userId] = {
    id: userId,
    balance: 0,
    purchases: []
  }
}

const user = getUser(db, ctx.from.id)
user.balance = Number(user.balance || 0) + Number(gift.value)

gift.used = true
gift.usedBy = userId
gift.usedAt = new Date().toLocaleString('pt-BR')

saveDB(db)

ctx.reply(`
✅ GIFT CARD RESGATADO

🎁 Código: ${gift.code}
💰 Valor recebido: ${money(gift.value)}
💳 Saldo atual: $money(user.balance)
`)
})

  bot.command('gift', (ctx) => {
const db = loadDB()

if (!db.gifts) db.gifts = []
if (!db.users) db.users = {}

  if (!isAdmin(ctx)) return ctx.reply('❌ Sem permissão.')
  const partes = ctx.message.text.split(' ')
  const codigo = partes[1]?.toUpperCase()
  const valor = Number((partes[2] || '').replace(',', '.'))

  if (!codigo || !valor) return ctx.reply('❌ Use: /gift CODIGO VALOR')

  if (db.gifts.find(g => g.code === codigo)) {
    return ctx.reply('❌ Esse Gift Card já existe.')
  }

  db.gifts.push({
    code: codigo,
    value: valor,
    used: false,
    createdAt: new Date().toLocaleString('pt-BR')
  })

  saveDB(db)

  ctx.reply(`
✅ Gift Card criado!

🎁 Código: ${codigo}
💰 Valor: ${money(valor)}
`)
})
bot.hears(/Gift Card/i, (ctx) => {
if (!isAdmin(ctx)) return ctx.reply('❌ Sem permissão.')

const db = loadDB()

if (!db.gifts) db.gifts = []
if (!db.users) db.users = {}

  ctx.reply(`
🎁 Para criar Gift Card:

/gift CODIGO VALOR

Exemplo:
/gift R$50 50

Cliente resgata com:
/resgatar R$50
`)
})
bot.command('resgatar', (ctx) => {
  const db = loadDB()

  if (!db.gifts) db.gifts = []
  if (!db.users) db.users = {}

const codigo = ctx.message.text
.replace('/resgatar', '')
.trim()
.toUpperCase()

const gift = db.gifts.find(g => g.code === codigo)

if (!gift) return ctx.reply('❌ Gift Card inválido.')
if (gift.used) return ctx.reply('❌ Esse Gift Card já foi usado.')

const userId = String(ctx.from.id)

if (!db.users[userId]) {
db.users[userId] = {
id: userId,
balance: 0,
purchases: []
}
}

db.users[userId].balance =
Number(db.users[userId].balance || 0) + Number(gift.value)

gift.used = true
gift.usedBy = userId
gift.usedAt = new Date().toLocaleString('pt-BR')

saveDB(db)

ctx.reply(`
✅ GIFT CARD RESGATADO!

🎁 Código: ${gift.code}
💰 Valor recebido: ${money(gift.value)}
💵 Saldo atual: ${money(db.users[userId].balance)}
`)
})

// 📊 ESTATÍSTICAS
bot.hears('📊 Estatísticas', (ctx) => {
  if (!isAdmin(ctx)) return ctx.reply('❌ Sem permissão.')

  const db = loadDB()

  const totalVendido = db.sales.reduce((s, v) => s + Number(v.price || 0), 0)

  ctx.reply(`
📊 ESTATÍSTICAS

📦 Produtos: ${db.products.length}
👤 Clientes: ${Object.keys(db.users).length}
🛒 Vendas: ${db.sales.length}
💰 Total vendido: ${money(totalVendido)}
🎁 Gift Cards: ${db.gifts.length}
`)
})

// ⚙️ CONFIGURAÇÕES
bot.hears('⚙️ Configurações', (ctx) => {
  if (!isAdmin(ctx)) return ctx.reply('❌ Sem permissão.')

  ctx.reply(`
⚙️ CONFIGURAÇÕES

🏪 Loja: RS Streaming
💳 Pagamento: Mercado Pago
🚀 Entrega: Automática
🎁 Gift Card: Ativo
🕒 Suporte: 24h a 48h
`)
})
bot.action('menu_products', async (ctx) => {
  await ctx.answerCbQuery()
  const db = loadDB()
  if (!db.products.length) return ctx.reply('Nenhum produto cadastrado no momento.')

  const buttons = db.products.map(p => [
    Markup.button.callback(`📺 ${p.name} — ${money(p.price)} | Estoque: ${p.stock.length}`, `buy_${p.id}`)
  ])
  buttons.push([Markup.button.callback('⬅️ Voltar', 'back_home')])

  ctx.reply('🛒 Produtos disponíveis:', Markup.inlineKeyboard(buttons))
})

bot.action(/buy_(.+)/, async (ctx) => {
  await ctx.answerCbQuery()

  const db = loadDB()
  const productId = ctx.match[1]
  const user = getUser(db, ctx.from.id)

  const produto = db.products.find(p => p.id === productId)

  if (!produto) {
    return ctx.reply('❌ Produto não encontrado.')
  }

  if (!produto.stock || produto.stock.length === 0) {
    return ctx.reply('❌ Produto sem estoque no momento.')
  }

  if (user.balance < produto.price) {
    return ctx.reply(`
❌ Saldo insuficiente.

💰 Seu saldo: ${money(user.balance)}
📦 Produto: ${produto.name}
💵 Valor: ${money(produto.price)}

Clique em 💰 adicionar saldo para recarregar.
`)
  }

  const entrega = produto.stock.shift()
  user.balance -= produto.price

  if (!db.sales) db.sales = []

  db.sales.push({
    userId: ctx.from.id,
    name: ctx.from.first_name,
    product: produto.name,
    price: produto.price,
    delivery: entrega,
    date: new Date().toLocaleString('pt-BR')
  })

  saveDB(db)

const tela = entrega.tela || 'Acesso único'

const pin = entrega.pin && entrega.pin.toLowerCase() !== 'sem pin'
? `\n⚠️ PIN ${entrega.pin} ⚠️`
: ''

ctx.reply(`
📦 COMPRA REALIZADA COM SUCESSO 📦

🛒 Produto: ${produto.name}
💰 Valor: ${money(produto.price)}

📅 Data da Compra:
${new Date().toLocaleString('pt-BR')}

⏳ Válido Até:
${new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('pt-BR')}

━━━━━━━━━━━━━━━

🔐 DADOS DE ACESSO

📧 Login: ${entrega.email}
🔑 Senha: ${entrega.senha}
📺 Tela: ${tela}
${pin}

━━━━━━━━━━━━━━━

📱 REGRAS DE USO

⚠️ Uso permitido em apenas 1 dispositivo
⚠️ Não altere e nem remova os dados da conta
⚠️ Não crie perfil na conta
⚠️ Caso seja identificado mais de um aparelho, o acesso poderá ser removido sem aviso

━━━━━━━━━━━━━━━

🛠️ SUPORTE

⏰ Atendimento de 24H até 48H
📲 Grupo de suporte:
https://chat.whatsapp.com/IuOQb614sFoEuPW6CNz6wX
━━━━━━━━━━━━━━━

💙 Obrigado pela preferência!
A RS Streaming agradece sua compra 🤝
`)
})

bot.action('saldo', async (ctx) => {

  ctx.reply(
`Pagamento apenas por PIX.
- Mínimo: R$2,00 | Máximo: R$150,00.
- Você pode ganhar bônus dependendo do valor da recarga.`,
{
  reply_markup: {
    inline_keyboard: [

      [
        { text: 'R$ 10', callback_data: 'pix_10' },
        { text: 'R$ 20', callback_data: 'pix_20' }
      ],

      [
        { text: 'R$ 50', callback_data: 'pix_50' },
        { text: 'R$ 100', callback_data: 'pix_100' }
      ],

      [
        { text: '⌨️ Digitar Outro Valor', callback_data: 'pix_custom' }
      ],

[
{ text: '⬅️ Retornar', callback_data: 'inicio' }
]
    ]
  }
})

})


async function gerarPix(ctx, valor) {

  try {

    await ctx.reply(`⏳ Gerando PIX de R$${valor}, aguarde...`)

    const client = new mercadopago.MercadoPagoConfig({
      accessToken: process.env.MP_ACCESS_TOKEN
    })

    const payment = new mercadopago.Payment(client)

   const pagamento = await payment.create({
  body: {
    transaction_amount: Number(valor),
    description: 'Recarga RS Streaming',
    payment_method_id: 'pix',
  external_reference: String(ctx.from.id),

date_of_expiration: new Date(Date.now() + 30 * 60 * 1000).toISOString(),

payer: {
      email: 'cliente@email.com'
    }
  }
})

const db = loadDB()

db.payments[String(pagamento.id)] = {
  userId: String(ctx.from.id),
  amount: Number(valor),
  status: 'pending'
}

saveDB(db)
setTimeout(() => {

  const db = loadDB()

  if (
    db.payments[String(pagamento.id)] &&
    db.payments[String(pagamento.id)].status === 'pending'
  ) {

    db.payments[String(pagamento.id)].status = 'expired'

    saveDB(db)

    ctx.reply('⏰ O PIX expirou. Gere um novo pagamento.')
  }

}, 30 * 60 * 1000)
const pix = pagamento.point_of_interaction?.transaction_data || pagamento.body?.point_of_interaction?.transaction_data

await ctx.replyWithPhoto(
  {
    source: Buffer.from(
      pix.qr_code_base64,
      'base64'
    )
  },
  {
caption: `✅ PIX GERADO COM SUCESSO

💰 Comprar saldo com pix automático:

⏰ Expira em: 30 minutos
💵 Valor: R$${valor}
✨ ID da compra: ${pagamento.id}

📄 Este código "copia e cola" é válido para apenas 1 pagamento.

💎 PIX COPIA E COLA:

<pre>${pix.qr_code}</pre>

🚀 Após o pagamento ser efetuado, seu saldo será liberado automaticamente.`,
parse_mode: 'HTML'
  }
)

} catch (erro) {
  console.log(erro)
  ctx.reply('❌ Erro ao gerar PIX.')
}

}
bot.action('pix_10', async (ctx) => {
try { await ctx.answerCbQuery() } catch {}
await gerarPix(ctx, 10)
})

bot.action('pix_20', async (ctx) => {
try { await ctx.answerCbQuery() } catch {}
await gerarPix(ctx, 20)
})

bot.action('pix_50', async (ctx) => {
try { await ctx.answerCbQuery() } catch {}
await gerarPix(ctx, 50)
})

bot.action('pix_100', async (ctx) => {
try { await ctx.answerCbQuery() } catch {}
await gerarPix(ctx, 100)
})

// ========================================
// VALOR PERSONALIZADO
// ========================================

bot.action('pix_custom', async (ctx) => {

try { await ctx.answerCbQuery() } catch {}

await ctx.reply(
`💰 Digite o valor que deseja adicionar.

Exemplos:
5
10
20
50`
)

})

bot.hears(/^(\d+([.,]\d{1,2})?)$/, async (ctx, next) => {

  const db = loadDB()

  if (db.esperandoQtd && db.esperandoQtd[String(ctx.from.id)]) {
    return next()
  }

  const valor = Number(
    ctx.message.text.replace(',', '.')
  )

  if (valor < 2) {
    return ctx.reply('❌ Valor mínimo: R$2,00')
  }

  if (valor > 150) {
    return ctx.reply('❌ Valor máximo: R$150,00')
  }

  await gerarPix(ctx, valor)

})

// ========================================
// VOLTAR MENU
// ========================================
bot.action('voltar_menu', async (ctx) => {
  try { await ctx.answerCbQuery() } catch {}
  try { await ctx.deleteMessage() } catch {}

  const db = loadDB()
  const user = getUser(db, ctx.from.id)

  const texto = `
😍 Bem-vindo à melhor loja de streamings do Telegram! ✨
🎬 Logins rápidos, seguros e pelo melhor preço!

‼️ Não encontrou o login que procura?
Entre em contato com nosso suporte, estamos à disposição para te ajudar! 😊

⏳ Suporte disponível de 24h a 48h! 🕘

📘 Seus Dados:
🆔 ID: ${ctx.from.id}
💰 Saldo Atual: ${money(user.balance)}
🏆 Bônus De Indicação: R$ 0,00
`

  try {
    return await ctx.replyWithPhoto(
      { url: 'https://i.ibb.co/W4qwybsF/perfil.jpg' },
      {
        caption: texto,
        ...mainMenu()
      }
    )
  } catch (e) {
    return ctx.reply(texto, mainMenu())
  }
})
// ========================================
// WEBHOOK AUTOMÁTICO
// ========================================

app.post('/webhook', async (req, res) => {

try {

const paymentId = req.body?.data?.id

if (!paymentId) {
return res.sendStatus(200)
}

const client = new mercadopago.MercadoPagoConfig({
  accessToken: process.env.MP_ACCESS_TOKEN
})

const paymentClient = new mercadopago.Payment(client)

const paymentInfo = await paymentClient.get({
  id: paymentId
})

const payment = paymentInfo.body || paymentInfo


if (payment.status === 'approved') {

const userId = payment.external_reference

const valor = Number(payment.transaction_amount)

const db = loadDB()

if (!db.users[userId]) {

db.users[userId] = {
balance: 0,
purchases: []
}

}

db.users[userId].balance += valor

saveDB(db)

await bot.telegram.sendMessage(
userId,
`✅ Pagamento aprovado!

💰 Saldo adicionado: R$${valor}`
)

}

res.sendStatus(200)

} catch (error) {

console.log(error)

res.sendStatus(500)

}

})


bot.command('check', async (ctx) => {
  const paymentId = ctx.message.text.split(' ')[1]
  if (!paymentId) return ctx.reply('Digite assim: /check ID_DO_PAGAMENTO')
  await checkAndCreditPayment(paymentId, ctx.from.id, ctx)
})

bot.action('menu_my_orders', async (ctx) => {
  await ctx.answerCbQuery()
  const db = loadDB()
  const user = getUser(db, ctx.from.id)
  if (!user.purchases.length) return ctx.reply('Você ainda não tem compras.')

  const text = user.purchases.slice(-10).map(o =>
`📦 ${o.product}
💰 ${money(o.price)}
🔐 ${o.delivered}
📅 ${new Date(o.date).toLocaleString('pt-BR')}`
  ).join('\n\n')
  ctx.reply(`📦 Suas últimas compras:\n\n${text}`)
})
bot.action('perfil_antigo2', async (ctx) => {
  await ctx.answerCbQuery()

  const db = loadDB()
  const user = getUser(db, ctx.from.id)

  ctx.reply(`👤 Seu Perfil

🆔 ID: ${ctx.from.id}
💰 Saldo Atual: ${money(user.balance)}
🏆 Bônus De Indicação: R$ 0,00`)
})

bot.action('saldo', async (ctx) => {
  await ctx.answerCbQuery()
  ctx.reply('💰 Escolha um valor para recarga.')
})

bot.action('ranking', async (ctx) => {
  await ctx.answerCbQuery()

  ctx.reply(`📊 Selecione o tipo de ranking que deseja visualizar:`, {
    reply_markup: {
      inline_keyboard: [
        [
          { text: '🟢 Top Saldo', callback_data: 'rank_saldo' },
          { text: '🟢 Top Depósitos', callback_data: 'rank_depositos' }
        ],
        [
          { text: '🟢 Recargas (30d)', callback_data: 'rank_recargas' },
          { text: '🟢 Vendas (30d)', callback_data: 'rank_vendas' }
        ],
        [
          { text: '🟢 Compras (30d)', callback_data: 'rank_compras' },
          { text: '🟢 Mais Ativos', callback_data: 'rank_ativos' }
        ],
        [
          { text: '🟢 Média de Compra', callback_data: 'rank_media' }
        ],
        [
         { text: '⬅️ Voltar', callback_data: 'inicio' }
        ]
      ]
    }
  })
})
bot.action('rank_saldo', async (ctx) => {
  await ctx.answerCbQuery()
  const db = loadDB()
  ctx.reply(`🏆 TOP SALDO\n\n${topRanking(db, 'balance', 'Top Saldo', '💰', 'Saldo')}`)
})

bot.action('rank_depositos', async (ctx) => {
  await ctx.answerCbQuery()
  const db = loadDB()
  ctx.reply(`🏦 TOP DEPÓSITOS\n\n${topRanking(db, 'totalDepositos', 'Top Depósitos', '💵', 'Total depositado')}`)
})

bot.action('rank_recargas', async (ctx) => {
  await ctx.answerCbQuery()
  const db = loadDB()
  ctx.reply(`📲 TOP RECARGAS\n\n${topRanking(db, 'totalRecargas', 'Top Recargas', '📲', 'Total em recargas')}`)
})

bot.action('rank_vendas', async (ctx) => {
  await ctx.answerCbQuery()
  const db = loadDB()
  ctx.reply(`🛒 TOP VENDAS\n\n${topRanking(db, 'totalVendas', 'Top Vendas', '💸', 'Total vendido')}`)
})

bot.action('rank_compras', async (ctx) => {
  await ctx.answerCbQuery()
  const db = loadDB()
  ctx.reply(`🛍️ TOP COMPRAS\n\n${topRanking(db, 'totalCompras', 'Top Compras', '🛒', 'Total comprado')}`)
})

bot.action('rank_ativos', async (ctx) => {
  await ctx.answerCbQuery()
  const db = loadDB()
  ctx.reply(`🔥 MAIS ATIVOS\n\n${topRanking(db, 'totalAtividades', 'Mais Ativos', '⚡', 'Atividades')}`)
})

bot.action('rank_media', async (ctx) => {
  await ctx.answerCbQuery()
  const db = loadDB()

  if (!db.users) db.users = {}

  Object.values(db.users).forEach(u => {
    u.mediaCompra = Number(u.qtdCompras || 0) > 0
      ? Number(u.totalCompras || 0) / Number(u.qtdCompras || 1)
      : 0
  })

  ctx.reply(`📈 MÉDIA DE COMPRA\n\n${topRanking(db, 'mediaCompra', 'Média de Compra', '📊', 'Média')}`)
})
bot.action('suporte', async (ctx) => {
  await ctx.answerCbQuery()
  ctx.reply('🧑‍💻 Suporte disponível de 24h a 48h.')
})

bot.action('alugar', async (ctx) => {
  await ctx.answerCbQuery()

  ctx.reply(
`🤖 QUER UM BOT DE VENDAS IGUAL A ESTE?

Alugue seu próprio Bot de Vendas totalmente automatizado para Telegram.

🛒 Loja automática
💰 Recarga via PIX
📦 Entrega automática
👥 Sistema de afiliados
🏆 Ranking
🎁 Gift Cards
📋 Painel ADM
📜 Histórico de compras
🔎 Pesquisa de produtos
🚨 Alertas automáticos
📲 Suporte integrado

📞 Para contratar clique abaixo.

💙 RS STREAMING`,
{
  reply_markup: {
    inline_keyboard: [
      [
        {
          text: '📲 ENTRAR EM CONTATO',
          url: 'https://wa.me/5591992239663?text=Olá,%20quero%20alugar%20o%20bot'
        }
      ]
    ]
  }
})
})

bot.action('buscar', async (ctx) => {
  await ctx.answerCbQuery()
  ctx.reply('🔎 Digite o nome do serviço.')
})
bot.action('menu_support', async (ctx) => {
  await ctx.answerCbQuery()

  ctx.reply(`
🛠 SUPORTE RS STREAMING

⏰ Atendimento: 24H até 48H

📲 ENTRE NO GRUPO DE SUPORTE:
https://chat.whatsapp.com/Iu0Qb614sFoEuPW6CNz6wX


⚠ Após entrar no grupo:
• Marque o ADM
• Envie seu problema
• Envie print do erro

💙 RS Streaming
`)
})

bot.hears('👨🏻‍💻 SUPORTE', (ctx) => {
  ctx.reply(`
🛠 SUPORTE RS STREAMING

⏰ Atendimento: 24H até 48H

📲 ENTRE NO GRUPO DE SUPORTE:
https://chat.whatsapp.com/Iu0Qb614sFoEuPW6CNz6wX

⚠ Após entrar no grupo:
• Marque o ADM
• Envie seu problema
• Envie print do erro

💙 RS Streaming
`)
})
function nomeUser(u) {
  return u.name || u.first_name || u.username || 'Cliente'
}

function topRanking(db, campo, titulo, emoji, textoValor) {
  if (!db.users) db.users = {}

  const ranking = Object.values(db.users)
    .sort((a, b) => Number(b[campo] || 0) - Number(a[campo] || 0))
    .slice(0, 10)

  if (!ranking.length || Number(ranking[0][campo] || 0) === 0) {
    return `❌ Ainda não há dados nesse ranking.`
  }

  return ranking.map((u, i) => {
    return `🟢 TOP ${i + 1}
👤 ${nomeUser(u)}
${emoji} ${textoValor}: ${campo.includes('qtd') || campo.includes('ativos') ? Number(u[campo] || 0) : money(u[campo] || 0)}`
  }).join('\n\n')
}

bot.action('alugar', async (ctx) => {
  await ctx.answerCbQuery()

  ctx.reply(
`🤖 QUER UM BOT DE VENDAS IGUAL A ESTE?

Alugue seu próprio Bot de Vendas totalmente automatizado para Telegram.

━━━━━━━━━━━━━━
✨ FUNCIONALIDADES
━━━━━━━━━━━━━━

🛒 Loja automática
💰 Recarga via PIX
📦 Entrega automática
👥 Sistema de afiliados
🏆 Ranking
🎁 Gift Cards
📋 Painel ADM
📜 Histórico de compras
🔎 Pesquisa de produtos
🚨 Alertas automáticos
📲 Suporte integrado

━━━━━━━━━━━━━━
📞 CONTRATAR BOT
━━━━━━━━━━━━━━

⚠️ Após entrar em contato:
• Informe que deseja alugar o bot
• Aguarde atendimento

💙 RS STREAMING`,
{
  reply_markup: {
    inline_keyboard: [
      [
        {
          text: '📲 ENTRAR EM CONTATO',
          url: 'https://wa.me/5591992239663?text=Olá,%20quero%20alugar%20o%20bot'
        }
      ],
      [
        {
          text: '⬅️ Voltar',
        callback_data: 'voltar_menu'
        }
      ]
    ]
  }
})
})
bot.hears(/PESQUISAR SERVIÇO/i, async (ctx) => {
  ctx.reply(
`🔎 PESQUISAR SERVIÇO

Clique no botão abaixo para pesquisar.`,
{
  reply_markup: {
    inline_keyboard: [
      [
        {
          text: '🔎 pesquisar logins',
          switch_inline_query_current_chat: ''
        }
      ]
    ]
  }
})
})

bot.on('inline_query', async (ctx) => {
  const db = loadDB()
  const query = ctx.inlineQuery.query.toLowerCase()

  if (!query) return

  const produtos = db.products || db.produtos || []

const encontrados = produtos.filter(p => {
  const estoque =
    p.stock?.length ||
    p.estoque?.length ||
    p.qtd ||
    0

  return (
    estoque > 0 &&
    String(p.name || p.nome || '')
      .toLowerCase()
      .includes(query)
  )
})

  const results = encontrados.map((p, i) => ({
    type: 'article',
    id: String(i),
    title: p.name || p.nome,
    description:
      `Valor: R$${p.price || p.valor} | Estoque: ${
        p.stock?.length || p.estoque?.length || p.qtd || 0
      }`,
    input_message_content: {
      message_text:
`🛍️ Produto: ${p.name || p.nome}

💰 Valor: R$${p.price || p.valor}
📦 Estoque: ${
  p.stock?.length || p.estoque?.length || p.qtd || 0
}

⏳ Duração: 30 dias`
    }
  }))

  await ctx.answerInlineQuery(results, {
    cache_time: 0
  })
})
bot.action('perfil', async (ctx) => {
    await ctx.answerCbQuery()

    const db = loadDB()
    const user = getUser(db, ctx.from.id)

    ctx.reply(`
✌️ OLÁ, RS STREAMING!
Aqui estão os detalhes da sua conta:

👤 DADOS DO USUÁRIO
├ Nome: ${ctx.from.first_name || 'Cliente'}
├ Username: @${ctx.from.username || 'semuser'}
└ ID: ${ctx.from.id}

💰 CARTEIRA
├ Saldo disponível: ${money(user.balance)}
├ Total recarregado (PIX): R$ 0,00
└ Total gasto em compras: R$ 0,00

📈 RESUMO DE ATIVIDADES
├ Total de compras: 0
└ Gifts resgatados: R$ 0,00

🛒 ÚLTIMA ATIVIDADE
└ Nenhuma compra encontrada.

🏆 AFILIADOS
├ Pessoas indicadas: 0
└ Seu link:
https://t.me/rsstreaming_bot?start=${ctx.from.id}
`,
{
reply_markup: {
inline_keyboard: [
[
{ text: '📥 BAIXAR HISTÓRICO COMPLETO', callback_data: 'historico' }
],
[
{ text: '↩️ Voltar', callback_data: 'inicio' }
]
]
}
})
})

+

function mostrarProdutos(ctx) {
  const db = loadDB()
const produtos = (db.products || []).filter(p => p.stock && p.stock.length > 0)

if (produtos.length === 0) {
  return ctx.reply('❌ Nenhum produto disponível no momento.')
}

const botoes = produtos.map((p) => [
  Markup.button.callback(
`${p.emoji ? p.emoji + ' ' : ''}${p.name.toUpperCase()} R$${Number(p.price).toFixed(2)} (Qnt: ${p.stock.length})`,
    `produto_${p.id}`
  )
])

botoes.push([Markup.button.callback('⬅️ Retornar', 'catalogo')])

 return ctx.reply(
`Bem-vindo(a)! Escolha uma categoria abaixo para explorar nossos produtos.

👇 Selecione uma opção:`,
    Markup.inlineKeyboard(botoes)
  )
}

bot.action(/produto_(.+)/, async (ctx) => {
  await ctx.answerCbQuery()

  const db = loadDB()
  const produto = db.products.find(p => p.id === ctx.match[1])

  if (!produto) {
    return ctx.reply('❌ Produto não encontrado.')
  }

ctx.reply(
`O MELHOR DO STREAMING EM UM SÓ LUGAR!

📽 Tenha acesso à Netflix, Disney+, Prime Video, Globoplay e muito mais, com entrega rápida e suporte.

💎 Vantagens
🎥 Qualidade Full HD / 4K
🔁 Suporte e substituição garantida
💰 Preços acessíveis

🛒 ${produto.name.toUpperCase()}
🔥 PREÇO: R$${Number(produto.price).toFixed(2)}
💵 SALDO: R$${Number(getUser(loadDB(), ctx.from.id).balance || 0).toFixed(2)}
📊 ESTOQUE: ${produto.stock.length} UND`,
Markup.inlineKeyboard([
[
Markup.button.callback('🛒 COMPRAR', `buy_${produto.id}`),
Markup.button.callback('🛒 comprar+1', `qtd_${produto.id}`)
],
[
Markup.button.callback('📘 Detalhes do Login', `info_${produto.id}`),
Markup.button.callback('🛒 Add Carrinho', `cart_${produto.id}`)
],
[
Markup.button.callback('⬅️ Retornar', 'voltar_menu')
]
])
  )
})
bot.action(/info_(.+)/, async (ctx) => {
  await ctx.answerCbQuery()

  const db = loadDB()
  const produtoId = ctx.match[1]
  const produto = db.products.find(p => p.id === produtoId)

  if (!produto) {
    return ctx.reply('❌ Produto não encontrado.')
  }

  ctx.reply(
`📘 DETALHES DO LOGIN

🛒 Produto: ${produto.name.toUpperCase()}
⏰ Duração: 30 dias
📊 Estoque: ${produto.stock.length} UND

✅ Entrega rápida após a compra
🔁 Suporte e substituição garantida
⚠️ Não altere dados da conta
⚠️ Use apenas conforme as regras informadas`,
    Markup.inlineKeyboard([
      [Markup.button.callback('⬅️ Retornar', `produto_${produto.id}`)]
    ])
  )
})
bot.action(/buy_(.+)/, async (ctx) => {

  await ctx.answerCbQuery()

  const db = loadDB()

  const produtoId = ctx.match[1]

  const produto = db.products.find(
    p => p.id === produtoId
  )

  if (!produto) {
    return ctx.reply('❌ Produto não encontrado.')
  }

  const user = getUser(db, ctx.from.id)

  if (user.balance < produto.price) {
    return ctx.reply('❌ Saldo insuficiente.')
  }

  if (produto.stock.length < 1) {
    return ctx.reply('❌ Estoque insuficiente.')
  }

  user.balance -= produto.price

  const login = produto.stock.shift()

  saveDB(db)

  ctx.reply(`
✅ COMPRA REALIZADA

📦 Produto: ${produto.name.toUpperCase()}

🔐 LOGIN:
${login}

💰 Saldo restante: R$${user.balance.toFixed(2)}
  `)

})
bot.action(/qtd_(.+)/, async (ctx) => {

  await ctx.answerCbQuery()

  const db = loadDB()

  const produtoId = ctx.match[1]

  const produto = db.products.find(
    p => p.id === produtoId
  )

  if (!produto) {
    return ctx.reply('❌ Produto não encontrado.')
  }

  db.esperandoQtd = db.esperandoQtd || {}

  db.esperandoQtd[String(ctx.from.id)] = produto.id

  saveDB(db)

  ctx.reply(
`🛒 Quantos logins de ${produto.name.toUpperCase()} você deseja comprar?

✍️ Digite apenas o número da quantidade.`
  )

})
bot.on('text', async (ctx, next) => {

  const db = loadDB()

  if (!db.esperandoQtd) {
    return next()
  }

  const produtoId = db.esperandoQtd[String(ctx.from.id)]

  if (!produtoId) {
    return next()
  }

  const produto = db.products.find(
    p => p.id === produtoId
  )

  if (!produto) {
    return ctx.reply('❌ Produto não encontrado.')
  }

  const quantidade = Number(ctx.message.text)

  if (isNaN(quantidade) || quantidade <= 0) {
    return ctx.reply('❌ Digite apenas números válidos.')
  }

  if (produto.stock.length < quantidade) {
    return ctx.reply('❌ Estoque insuficiente.')
  }

  const user = getUser(db, ctx.from.id)

  const total = produto.price * quantidade

  if (user.balance < total) {
    return ctx.reply('❌ Saldo insuficiente.')
  }

  user.balance -= total

let logins = ''

for (let i = 0; i < quantidade; i++) {

const login = produto.stock.shift()

logins += `
🔐 LOGIN ${i + 1}:
${login}
`
}

delete db.esperandoQtd[String(ctx.from.id)]

saveDB(db)

ctx.reply(`
✅ COMPRA REALIZADA

📦 Produto: ${produto.name.toUpperCase()}

${logins}

💰 Saldo restante: R$${user.balance.toFixed(2)}
`)

})
bot.action(/cart_(.+)/, async (ctx) => {

  await ctx.answerCbQuery()

  const db = loadDB()

  const produtoId = ctx.match[1]

  const produto = db.products.find(
    p => p.id === produtoId
  )

  if (!produto) {
    return ctx.reply('❌ Produto não encontrado.')
  }

  const user = getUser(db, ctx.from.id)

  if (!user.cart) {
    user.cart = []
  }

  user.cart.push({
    id: produto.id,
    nome: produto.name,
    preco: produto.price
  })

  saveDB(db)

  let texto = `
🛒 CARRINHO DE COMPRAS

━━━━━━━━━━━━━━━
`

  let total = 0

  user.cart.forEach((item, index) => {

    texto += `
${index + 1}️⃣ ${item.nome}

💰 Valor: R$${item.preco.toFixed(2)}

━━━━━━━━━━━━━━━
`

    total += item.preco

  })

  texto += `

💵 TOTAL: R$${total.toFixed(2)}
`

  ctx.reply(texto, {
    reply_markup: {
      inline_keyboard: [
        [
          {
            text: '✅ Finalizar Compra',
            callback_data: 'finalizar_carrinho'
          }
        ],
        [
          {
            text: '🧹 Limpar Carrinho',
            callback_data: 'limpar_carrinho'
          }
        ],
        [
          {
            text: '⬅️ Voltar',
            callback_data: 'voltar_menu'
          }
        ]
      ]
    }
  })

})
function catalogoMenu() {
  return Markup.inlineKeyboard([
    [Markup.button.callback('🛒 Ver Todos os Produtos', 'ver_todos_produtos')],
    [
      Markup.button.callback('🎁 Combos', 'combos'),
      Markup.button.callback('🔥 Bônus diário', 'bonus_diario')
    ],
    [Markup.button.callback('↩️ Voltar', 'voltar_menu')]
  ])
}

bot.action('catalogo', async (ctx) => {
  console.log('CLICOU EM CATALOGO')
  try {
    await ctx.answerCbQuery()
  } catch (e) {}

  try {
    await ctx.deleteMessage()
  } catch (e) {}

  return ctx.reply(
`📦 Menu Principal

🛒 Escolha uma opção abaixo:`,
    catalogoMenu()
  )
})

bot.action('ver_todos_produtos', async (ctx) => {
  try { await ctx.answerCbQuery() } catch {}
  try { await ctx.deleteMessage() } catch {}

  const db = loadDB()

  const produtos = (db.products || []).filter(p =>
    p && p.name && Array.isArray(p.stock) && p.stock.length > 0
  )

  if (produtos.length === 0) {
    return ctx.reply('❌ Nenhum produto com estoque disponível no momento.')
  }

  const botoes = produtos.map(p => [
    Markup.button.callback(
      `${p.name.toUpperCase()} R$${Number(p.price || 0).toFixed(2)} (Qnt: ${p.stock.length})`,
      `produto_${p.id}`
    )
  ])

  botoes.push([Markup.button.callback('⬅️ Retornar', 'catalogo')])

  return ctx.reply(
`Bem-vindo(a)! Escolha uma categoria abaixo para explorar nossos produtos.

👇 Selecione uma opção:`,
    Markup.inlineKeyboard(botoes)
  )
})
// =====================================
// SISTEMA DE COMBOS COMPLETO
// =====================================

function comboMenu() {
  return {
    reply_markup: {
      inline_keyboard: [
        [
          {
            text: '⬅️ Retornar',
            callback_data: 'catalogo'
          }
        ]
      ]
    }
  }
}

// =====================================
// MOSTRAR COMBOS
// =====================================

bot.action('combos', async (ctx) => {

  await ctx.answerCbQuery()

  const db = loadDB()

  if (!db.combos) {
    db.combos = []
    saveDB(db)
  }

  if (db.combos.length <= 0) {
    return ctx.reply(
`🎁 Nossos combos especiais:

❌ Nenhum combo disponível no momento`,
      comboMenu()
    )
  }

  const botoes = db.combos.map(combo => [
    {
      text: `🔥 ${combo.name} • R$${combo.price.toFixed(2)}`,
      callback_data: `buy_combo_${combo.id}`
    }
  ])

  botoes.push([
    {
      text: '⬅️ Retornar',
      callback_data: 'catalogo'
    }
  ])

  return ctx.reply(
`🎁 Nossos combos especiais:`,
    {
      reply_markup: {
        inline_keyboard: botoes
      }
    }
  )
})

// =====================================
// COMPRAR COMBO
// =====================================

bot.action(/^buy_combo_(.+)$/, async (ctx) => {

  await ctx.answerCbQuery()

  const db = loadDB()
  const user = getUser(db, ctx.from.id)

  const comboId = ctx.match[1]

  const combo = db.combos.find(c => c.id === comboId)

  if (!combo) {
    return ctx.reply('❌ Combo não encontrado.')
  }

  if (!combo.stock || combo.stock.length <= 0) {
    return ctx.reply('❌ Combo sem estoque.')
  }

  if (user.balance < combo.price) {
    return ctx.reply(
`❌ Saldo insuficiente.

💰 Valor do combo: R$${combo.price.toFixed(2)}
💵 Seu saldo: ${money(user.balance)}`
    )
  }

  const entrega = combo.stock.shift()

  user.balance -= combo.price

  user.lastPurchaseDate = new Date().toDateString()

  saveDB(db)

  return ctx.reply(
`✅ Compra realizada com sucesso!

📦 COMBO:
${combo.name}

💰 Valor pago: R$${combo.price.toFixed(2)}

🔐 Dados:

${entrega}

🕒 Aproveite seu combo!`
  )

})

// =====================================
// EXEMPLO DATABASE.JSON
// =====================================

/*

"combos": [
  {
    "id": "combo1",
    "name": "Netflix + Disney+",
    "price": 18,
    "stock": [
      "Netflix:\nEmail: teste1@gmail.com\nSenha: 123456\n\nDisney:\nEmail: disney1@gmail.com\nSenha: 654321",

      "Netflix:\nEmail: teste2@gmail.com\nSenha: 123456\n\nDisney:\nEmail: disney2@gmail.com\nSenha: 654321"
    ]
  },

  {
    "id": "combo2",
    "name": "Prime Video + HBO Max",
    "price": 12,
    "stock": [
      "Prime:\nEmail: prime@gmail.com\nSenha: 123456\n\nHBO:\nEmail: hbo@gmail.com\nSenha: 654321"
    ]
  }
]

*/

// =====================================
// BOTÃO RETORNAR
// =====================================

// ===================================
// BOTÃO CATÁLOGO
// ==================================

async function createPixPayment({ amount, userId, description }) {
  const response = await fetch('https://api.mercadopago.com/v1/payments', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${MP_ACCESS_TOKEN}`,
      'Content-Type': 'application/json',
      'X-Idempotency-Key': uuidv4()
    },
    body: JSON.stringify({
      transaction_amount: Number(amount),
      description,
      payment_method_id: 'pix',
      payer: {
        email: `cliente${userId}@email.com`
      }
    })
  })

  if (!response.ok) throw new Error(await response.text())
  return response.json()
}

async function getPayment(paymentId) {
  const response = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
    headers: { 'Authorization': `Bearer ${MP_ACCESS_TOKEN}` }
  })
  if (!response.ok) throw new Error(await response.text())
  return response.json()
}

async function checkAndCreditPayment(paymentId, telegramId, ctx = null) {
  const db = loadDB()
  const localPayment = db.payments[paymentId]
  if (!localPayment) {
    if (ctx) await ctx.reply('Pagamento não encontrado no banco local.')
    return
  }
  if (localPayment.status === 'approved') {
    if (ctx) await ctx.reply('Esse pagamento já foi creditado.')
    return
  }

const payment = await getPayment(paymentId)

console.log('STATUS PAGAMENTO:', payment.status)
console.log(payment)

if (payment.status === 'approved') {
    const user = getUser(db, localPayment.userId)
    user.balance += Number(localPayment.amount)
    localPayment.status = 'approved'
    saveDB(db)

    const msg = `✅ Pagamento aprovado!\n💰 Saldo adicionado: ${money(localPayment.amount)}\n💳 Saldo atual: ${money(user.balance)}`
    if (ctx) await ctx.reply(msg, mainMenu())
    else await bot.telegram.sendMessage(localPayment.userId, msg)
  } else {
    if (ctx) await ctx.reply(`⏳ Pagamento ainda está: ${payment.status}`)
  }
}

app.post('/webhook/mercadopago', async (req, res) => {
  try {
    console.log('WEBHOOK MERCADO PAGO:', req.body)

    const paymentId = req.body?.data?.id || req.body?.id || req.query?.id

    console.log('PAYMENT ID:', paymentId)

    if (paymentId) await checkAndCreditPayment(String(paymentId))

    res.sendStatus(200)
  } catch (e) {
    console.error(e)
    res.sendStatus(200)
  }
})

app.get('/', (req, res) => res.send('Bot RS Streaming online'))
app.get('/', (req, res) => res.send('Bot RS Streaming online'))

app.post('/webhook', async (req, res) => {
  try {

    console.log(req.body)

    const paymentId = req.body?.data?.id

    if (paymentId) {
      await checkAndCreditPayment(String(paymentId))
    }

    res.sendStatus(200)

  } catch (error) {
    console.log(error)
    res.sendStatus(500)
  }
})

bot.launch()
app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`))

process.once('SIGINT', () => bot.stop('SIGINT'))
process.once('SIGTERM', () => bot.stop('SIGTERM'))
