'use client'

import { useState } from 'react'
import { Dialog, DialogPanel } from '@headlessui/react'
import { CalendarIcon, ClockIcon, XMarkIcon, ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline'

interface Agendamento {
  id: string
  sala: string
  data: string
  horarioInicio: string
  horarioFim: string
  responsavel: string
  descricao: string
}

const salas = ['Santos', 'Machado', 'Franca']
const horarios = [
  '08:00', '09:00', '10:00', '11:00', '12:00', '13:00',
  '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'
]

const formatarData = (data: Date) => {
  return data.toISOString().split('T')[0]
}

const formatarDataExibicao = (dataStr: string) => {
  const data = new Date(dataStr + 'T00:00:00')
  return data.toLocaleDateString('pt-BR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

export default function AgendadorSalas() {
  const [agendamentos, setAgendamentos] = useState<Agendamento[]>([])
  const [modalAberto, setModalAberto] = useState(false)
  const [dataAtual, setDataAtual] = useState(formatarData(new Date()))
  const [salaEscolhida, setSalaEscolhida] = useState('')
  const [horarioInicioEscolhido, setHorarioInicioEscolhido] = useState('')
  const [horarioFimEscolhido, setHorarioFimEscolhido] = useState('')
  const [responsavel, setResponsavel] = useState('')
  const [descricao, setDescricao] = useState('')

  const estaOcupado = (sala: string, horario: string) => {
    return agendamentos.some(ag => {
      if (ag.sala !== sala || ag.data !== dataAtual) return false
      
      const horarioIndex = horarios.indexOf(horario)
      const inicioIndex = horarios.indexOf(ag.horarioInicio)
      const fimIndex = horarios.indexOf(ag.horarioFim)
      
      return horarioIndex >= inicioIndex && horarioIndex < fimIndex
    })
  }

  const obterAgendamento = (sala: string, horario: string) => {
    return agendamentos.find(ag => {
      if (ag.sala !== sala || ag.data !== dataAtual) return false
      
      const horarioIndex = horarios.indexOf(horario)
      const inicioIndex = horarios.indexOf(ag.horarioInicio)
      const fimIndex = horarios.indexOf(ag.horarioFim)
      
      return horarioIndex >= inicioIndex && horarioIndex < fimIndex
    })
  }

  const abrirModal = (sala: string, horario: string) => {
    setSalaEscolhida(sala)
    setHorarioInicioEscolhido(horario)
    setHorarioFimEscolhido('')
    setModalAberto(true)
  }

  const fecharModal = () => {
    setModalAberto(false)
    setSalaEscolhida('')
    setHorarioInicioEscolhido('')
    setHorarioFimEscolhido('')
    setResponsavel('')
    setDescricao('')
  }

  const confirmarAgendamento = () => {
    if (!responsavel.trim()) {
      alert('Por favor, informe o responsável')
      return
    }

    if (!horarioFimEscolhido) {
      alert('Por favor, selecione o horário final')
      return
    }

    const inicioIndex = horarios.indexOf(horarioInicioEscolhido)
    const fimIndex = horarios.indexOf(horarioFimEscolhido)

    if (fimIndex <= inicioIndex) {
      alert('O horário final deve ser posterior ao horário inicial')
      return
    }

    // Verificar se algum horário no intervalo já está ocupado
    for (let i = inicioIndex; i < fimIndex; i++) {
      if (estaOcupado(salaEscolhida, horarios[i])) {
        alert(`O horário ${horarios[i]} já está ocupado nesta sala`)
        return
      }
    }

    const novoAgendamento: Agendamento = {
      id: Date.now().toString(),
      sala: salaEscolhida,
      data: dataAtual,
      horarioInicio: horarioInicioEscolhido,
      horarioFim: horarioFimEscolhido,
      responsavel: responsavel.trim(),
      descricao: descricao.trim()
    }

    setAgendamentos([...agendamentos, novoAgendamento])
    fecharModal()
  }

  const cancelarAgendamento = (id: string) => {
    setAgendamentos(agendamentos.filter(ag => ag.id !== id))
  }

  const navegarData = (direcao: 'anterior' | 'proximo') => {
    const dataAtualObj = new Date(dataAtual + 'T00:00:00')
    if (direcao === 'anterior') {
      dataAtualObj.setDate(dataAtualObj.getDate() - 1)
    } else {
      dataAtualObj.setDate(dataAtualObj.getDate() + 1)
    }
    setDataAtual(formatarData(dataAtualObj))
  }

  const irParaHoje = () => {
    setDataAtual(formatarData(new Date()))
  }

  const horariosDisponiveis = horarios.filter(h => {
    const index = horarios.indexOf(h)
    const inicioIndex = horarios.indexOf(horarioInicioEscolhido)
    return index > inicioIndex
  })

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <CalendarIcon className="h-8 w-8 text-indigo-600 mr-3" />
              <h1 className="text-3xl font-bold tracking-tight text-gray-900">
                Agendador de Salas de Reunião
              </h1>
            </div>
            
            {/* Navegação de Data */}
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navegarData('anterior')}
                className="flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                <ChevronLeftIcon className="h-4 w-4 mr-1" />
                Anterior
              </button>
              
              <div className="text-center">
                <div className="text-lg font-semibold text-gray-900">
                  {formatarDataExibicao(dataAtual)}
                </div>
                <button
                  onClick={irParaHoje}
                  className="text-sm text-blue-600 hover:text-blue-800 underline"
                >
                  Ir para hoje
                </button>
              </div>
              
              <button
                onClick={() => navegarData('proximo')}
                className="flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                Próximo
                <ChevronRightIcon className="h-4 w-4 ml-1" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Grade de Horários</h2>
            <p className="text-sm text-gray-500">Clique em um horário disponível para agendar</p>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Horário
                  </th>
                  {salas.map(sala => (
                    <th key={sala} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Sala {sala}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {horarios.map(horario => (
                  <tr key={horario}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      <div className="flex items-center">
                        <ClockIcon className="h-4 w-4 text-gray-400 mr-2" />
                        {horario}
                      </div>
                    </td>
                    {salas.map(sala => {
                      return (
                        <td key={`${sala}-${horario}`} className="px-6 py-4 whitespace-nowrap">
                          {estaOcupado(sala, horario) ? (
                            <div className="relative group">
                              <div className="bg-red-100 border border-red-300 rounded p-2 text-xs">
                                <div className="font-medium text-red-800">
                                  {obterAgendamento(sala, horario)?.responsavel}
                                </div>
                                <div className="text-red-600 text-xs">
                                  {obterAgendamento(sala, horario)?.horarioInicio} - {obterAgendamento(sala, horario)?.horarioFim}
                                </div>
                                <div className="text-red-600 truncate">
                                  {obterAgendamento(sala, horario)?.descricao}
                                </div>
                              </div>
                              <button
                                onClick={() => {
                                  const agendamento = obterAgendamento(sala, horario)
                                  if (agendamento && window.confirm('Deseja cancelar este agendamento?')) {
                                    cancelarAgendamento(agendamento.id)
                                  }
                                }}
                                className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                ×
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => abrirModal(sala, horario)}
                              className="w-full h-full bg-green-50 border border-green-200 rounded p-2 text-xs text-green-700 hover:bg-green-100 transition-colors"
                            >
                              Disponível
                            </button>
                          )}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <Dialog open={modalAberto} onClose={fecharModal} className="relative z-50">
        <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <DialogPanel className="mx-auto max-w-sm rounded bg-white p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">
                Agendar Reunião
              </h3>
              <button
                onClick={fecharModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Sala: {salaEscolhida}
                </label>
                <label className="block text-sm font-medium text-gray-700">
                  Data: {formatarDataExibicao(dataAtual)}
                </label>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Horário Inicial
                </label>
                <select
                  value={horarioInicioEscolhido}
                  onChange={(e) => setHorarioInicioEscolhido(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value={horarioInicioEscolhido}>{horarioInicioEscolhido}</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Horário Final
                </label>
                <select
                  value={horarioFimEscolhido}
                  onChange={(e) => setHorarioFimEscolhido(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  disabled={!horarioInicioEscolhido}
                >
                  <option value="">Selecione o horário final</option>
                  {horariosDisponiveis.map(horario => (
                    <option key={horario} value={horario}>{horario}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Responsável
                </label>
                <input
                  type="text"
                  value={responsavel}
                  onChange={(e) => setResponsavel(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Nome do responsável"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Descrição
                </label>
                <textarea
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Descrição da reunião"
                  rows={3}
                />
              </div>
              
              <div className="flex gap-3 pt-4">
                <button
                  onClick={confirmarAgendamento}
                  disabled={!responsavel.trim() || !horarioFimEscolhido}
                  className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  Confirmar
                </button>
                <button
                  onClick={fecharModal}
                  className="flex-1 bg-gray-200 text-gray-800 px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-300"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </DialogPanel>
        </div>
      </Dialog>
    </div>
  )
}