<template>
  <div class="min-h-screen bg-base-200 p-8 flex flex-col items-center">
    <div class="card w-full max-w-2xl bg-base-100 shadow-xl">
      <div class="card-body">
        <h2 class="card-title text-2xl font-bold text-center justify-center">Monte sua Fita Cassete</h2>

        <div class="form-control w-full mt-4">
          <label class="label"><span class="label-text">Seu Nome</span></label>
          <input v-model="nome" type="text" placeholder="Ex: Lucas" class="input input-bordered w-full" />
        </div>

        <div class="form-control w-full mt-4">
          <label class="label"><span class="label-text">Como quer enviar as músicas?</span></label>
          <select v-model="tipoOrigem" class="select select-bordered w-full">
            <option value="playlist_url">Enviar Link (Spotify, YouTube, etc)</option>
            <option value="manual">Digitar faixa por faixa</option>
          </select>
        </div>

        <div v-if="tipoOrigem === 'playlist_url'" class="form-control w-full mt-4">
          <label class="label"><span class="label-text">Link do Álbum ou Playlist</span></label>
          <input v-model="urlOrigem" type="url" placeholder="https://..." class="input input-bordered w-full" />
        </div>

        <div v-if="tipoOrigem === 'manual'" class="mt-4">
          <h3 class="font-semibold mb-2">Lista de Faixas</h3>
          <div v-for="(faixa, index) in faixas" :key="index" class="flex gap-2 mb-2 items-center">
            <span class="font-mono text-sm w-6">{{ faixa.posicao }}.</span>
            <input v-model="faixa.titulo" type="text" placeholder="Nome da música" class="input input-bordered input-sm flex-1" />
            <input v-model="faixa.artista" type="text" placeholder="Artista (opcional)" class="input input-bordered input-sm flex-1" />
          </div>
          <button type="button" @click="adicionarFaixa" class="btn btn-outline btn-sm mt-2">
            + Adicionar Música
          </button>
        </div>

        <div class="card-actions justify-end mt-6">
          <button @click="enviarEncomenda" class="btn btn-primary w-full">Enviar Encomenda</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const nome = ref('')
const tipoOrigem = ref<'playlist_url' | 'manual'>('playlist_url')
const urlOrigem = ref('')
const faixas = ref<{ posicao: number; titulo: string; artista: string }[]>([
  { posicao: 1, titulo: '', artista: '' }
])

const adicionarFaixa = () => {
  faixas.value.push({
    posicao: faixas.value.length + 1,
    titulo: '',
    artista: ''
  })
}

const enviarEncomenda = async () => {
  try {
    const payload = {
      clienteNome: nome.value,
      tipoOrigem: tipoOrigem.value,
      ...(tipoOrigem.value === 'playlist_url' ? { urlOrigem: urlOrigem.value } : { faixas: faixas.value })
    }

    const response = await $fetch('/api/encomenda', {
      method: 'POST',
      body: payload
    })

    if (response.success) {
      alert('Encomenda recebida!')
    }
  } catch (err) {
    console.error(err)
    alert('Erro ao enviar. Tente novamente.')
  }
}
</script>


