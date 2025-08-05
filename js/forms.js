// Form handling module
import { db } from './database.js';
import { renderClientList } from './clients.js';
import { switchTab, showNotification, updateGlobalSearchDatalist } from './ui.js';
import { getCurrentUser } from './auth.js';
import { supabase, toSnakeCase, toCamelCase } from './supabase.js';

export function setupFormHandlers() {
    setupAgeSelection();
    setupCepHandlers();
    setupClientForms();
    setupEditClientModal();
}

function setupAgeSelection() {
    const ageRadios = document.querySelectorAll('input[name="age-type"]');
    const adultForm = document.getElementById('form-novo-cliente-adulto');
    const minorForm = document.getElementById('form-novo-cliente-menor');
    
    if (ageRadios && adultForm && minorForm) {
        ageRadios.forEach(radio => {
            radio.addEventListener('change', (e) => {
                if (e.target.value === 'adult') {
                    adultForm.style.display = 'block';
                    minorForm.style.display = 'none';
                } else {
                    adultForm.style.display = 'none';
                    minorForm.style.display = 'block';
                }
            });
        });
    }
}

function setupCepHandlers() {
    const cepAdulto = document.getElementById('cep-cliente-adulto');
    const cepMenor = document.getElementById('cep-cliente-menor');
    
    if (cepAdulto) {
        cepAdulto.addEventListener('input', handleCepInput);
    }
    if (cepMenor) {
        cepMenor.addEventListener('input', handleCepInput);
    }
}

async function handleCepInput(e) {
    const cep = e.target.value.replace(/\D/g, '');
    if (cep.length === 8) {
        try {
            const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
            if (!response.ok) throw new Error('CEP não encontrado');
            const data = await response.json();
            if (data.erro) throw new Error('CEP inválido');

            const isAdult = e.target.id === 'cep-cliente-adulto';
            const suffix = isAdult ? '-adulto' : '-menor';

            document.getElementById(`logradouro-cliente${suffix}`).value = data.logradouro;
            document.getElementById(`bairro-cliente${suffix}`).value = data.bairro;
            document.getElementById(`cidade-cliente${suffix}`).value = data.localidade;
            document.getElementById(`estado-cliente${suffix}`).value = data.uf;
            document.getElementById(`numero-cliente${suffix}`).focus();
        } catch (error) {
            console.error("Erro ao buscar CEP:", error);
            showNotification('Erro ao buscar CEP: ' + error.message, 'error');
        }
    }
}

function setupClientForms() {
    const formAdulto = document.getElementById('form-novo-cliente-adulto');
    const formMenor = document.getElementById('form-novo-cliente-menor');

    if (formAdulto) {
        formAdulto.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            try {
                const currentUser = getCurrentUser();
                const formData = new FormData(formAdulto);
                const clientData = Object.fromEntries(formData);
                
                // Validar CPF duplicado
                if (clientData.cpf && db.clients.some(client => client.cpf === clientData.cpf)) {
                    showNotification('Já existe um cliente cadastrado com este CPF.', 'error');
                    return;
                }

                // Preparar dados do cliente
                const newClient = {
                    type: 'adult',
                    ...clientData,
                    createdBy: currentUser.id,
                    createdAt: new Date().toISOString()
                };

                // Salvar no Supabase
                const { data, error } = await supabase
                    .from('clients')
                    .insert([toSnakeCase(newClient)])
                    .select()
                    .single();

                if (error) throw error;

                // Atualizar cache local
                const savedClient = toCamelCase(data);
                db.clients.push(savedClient);
                
                formAdulto.reset();
                document.getElementById('modal-novo-cliente').style.display = 'none';
                showNotification('Cliente cadastrado com sucesso!', 'success');
                renderClientList();
                updateGlobalSearchDatalist();
            } catch (error) {
                console.error('Erro ao cadastrar cliente:', error);
                showNotification('Erro ao cadastrar cliente: ' + error.message, 'error');
            }
        });
    }

    if (formMenor) {
        formMenor.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            try {
                const currentUser = getCurrentUser();
                const formData = new FormData(formMenor);
                const clientData = Object.fromEntries(formData);
                
                // Preparar dados do cliente menor
                const newClient = {
                    type: 'minor',
                    ...clientData,
                    createdBy: currentUser.id,
                    createdAt: new Date().toISOString()
                };

                // Salvar no Supabase
                const { data, error } = await supabase
                    .from('clients')
                    .insert([toSnakeCase(newClient)])
                    .select()
                    .single();

                if (error) throw error;

                // Atualizar cache local
                const savedClient = toCamelCase(data);
                db.clients.push(savedClient);
                
                formMenor.reset();
                document.getElementById('modal-novo-cliente').style.display = 'none';
                showNotification('Cliente menor cadastrado com sucesso!', 'success');
                renderClientList();
                updateGlobalSearchDatalist();
            } catch (error) {
                console.error('Erro ao cadastrar cliente menor:', error);
                showNotification('Erro ao cadastrar cliente: ' + error.message, 'error');
            }
        });
    }
}

function setupEditClientModal() {
    const editModal = document.getElementById('modal-edit-client');
    if (!editModal) return;

    const closeButtons = editModal.querySelectorAll('.close-modal');
    closeButtons.forEach(button => {
        button.addEventListener('click', () => {
            editModal.style.display = 'none';
        });
    });
}
