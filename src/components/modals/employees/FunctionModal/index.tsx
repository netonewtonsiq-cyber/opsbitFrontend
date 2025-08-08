'use client';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SectorSelect } from '@/components/ui/sector-select';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';

import { useFunctionsStore } from '@/store/employees/functions.store';
import { IFunction } from '@/types/Function';
import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface FunctionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedFunction?: IFunction | null;
  mode?: 'edit' | 'view' | 'create';
  onSuccess?: () => void;
}

export default function FunctionModal({
  open,
  onOpenChange,
  selectedFunction,
  mode = 'create',
  onSuccess,
}: FunctionModalProps) {
  const { createFunction, updateFunction } = useFunctionsStore();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('geral');

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [sectorId, setSectorId] = useState('');
  const [isActive, setIsActive] = useState(true);

  // Competencies and required training
  const [competencies, setCompetencies] = useState<string[]>([]);
  const [requiredTraining, setRequiredTraining] = useState<string[]>([]);
  const [newCompetency, setNewCompetency] = useState('');
  const [newTraining, setNewTraining] = useState('');

  // Feedback criterias
  const [feedbacks, setFeedbacks] = useState<
    {
      name: string;
      description: string;
      criterias: { name: string; description: string; weight: number }[];
    }[]
  >([]);
  const [newFeedbackName, setNewFeedbackName] = useState('');
  const [newFeedbackDescription, setNewFeedbackDescription] = useState('');
  const [selectedFeedbackIndex, setSelectedFeedbackIndex] = useState<number | null>(null);
  const [newCriteriaName, setNewCriteriaName] = useState('');
  const [newCriteriaDescription, setNewCriteriaDescription] = useState('');
  const [newCriteriaWeight, setNewCriteriaWeight] = useState(1);

  const isEditing = mode === 'edit' && !!selectedFunction?._id;
  const isViewing = mode === 'view';
  const isCreating = mode === 'create';
  const isReadOnly = isViewing;

  useEffect(() => {
    if (selectedFunction && open && (isEditing || isViewing)) {
      setName(selectedFunction.name || '');
      setDescription(selectedFunction.description || '');
      setSectorId(selectedFunction.sectorId || '');
      setIsActive(selectedFunction.isActive ?? true);
      setCompetencies(selectedFunction.competencies || []);
      setRequiredTraining(selectedFunction.requiredTraining || []);
      setFeedbacks(selectedFunction.feedbacks || []);
    } else if (open && isCreating) {
      // Reset form for create mode
      setName('');
      setDescription('');
      setSectorId('');
      setIsActive(true);
      setCompetencies([]);
      setRequiredTraining([]);
      setFeedbacks([]);
    }
  }, [selectedFunction, open, isEditing, isViewing, isCreating]);

  const validateForm = () => {
    if (!name.trim()) {
      toast.error('Nome é obrigatório');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const functionData: IFunction = {
        name: name.trim(),
        description: description.trim() || undefined,
        sectorId: sectorId || undefined,
        isActive,
        competencies: competencies.length > 0 ? competencies : undefined,
        requiredTraining: requiredTraining.length > 0 ? requiredTraining : undefined,
        feedbacks: feedbacks.length > 0 ? feedbacks : undefined,
      };

      if (isEditing && selectedFunction?._id) {
        await updateFunction(selectedFunction._id, functionData);
        toast.success('Função atualizada com sucesso!');
      } else if (isCreating) {
        await createFunction(functionData);
        toast.success('Função criada com sucesso!');
      }

      onSuccess?.();
      onOpenChange(false);
    } catch (error) {
      console.error('Error saving function:', error);
      toast.error(isEditing ? 'Erro ao atualizar função' : 'Erro ao criar função');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckboxChange = (checked: boolean) => {
    if (!isReadOnly) {
      setIsActive(checked);
    }
  };

  const resetForm = () => {
    setName('');
    setDescription('');
    setSectorId('');
    setIsActive(true);
    setCompetencies([]);
    setRequiredTraining([]);
    setFeedbacks([]);
    setActiveTab('geral');
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      resetForm();
    }
    onOpenChange(newOpen);
  };

  // Handle competencies and training
  const addCompetency = () => {
    if (newCompetency.trim() && !competencies.includes(newCompetency.trim())) {
      setCompetencies([...competencies, newCompetency.trim()]);
      setNewCompetency('');
    }
  };

  const removeCompetency = (index: number) => {
    setCompetencies(competencies.filter((_, i) => i !== index));
  };

  const addTraining = () => {
    if (newTraining.trim() && !requiredTraining.includes(newTraining.trim())) {
      setRequiredTraining([...requiredTraining, newTraining.trim()]);
      setNewTraining('');
    }
  };

  const removeTraining = (index: number) => {
    setRequiredTraining(requiredTraining.filter((_, i) => i !== index));
  };

  // Handle feedback groups and criterias
  const addFeedbackGroup = () => {
    if (newFeedbackName.trim()) {
      setFeedbacks([
        ...feedbacks,
        {
          name: newFeedbackName.trim(),
          description: newFeedbackDescription.trim(),
          criterias: [],
        },
      ]);
      setNewFeedbackName('');
      setNewFeedbackDescription('');
      setSelectedFeedbackIndex(feedbacks.length);
    }
  };

  const removeFeedbackGroup = (index: number) => {
    setFeedbacks(feedbacks.filter((_, i) => i !== index));
    if (selectedFeedbackIndex === index) {
      setSelectedFeedbackIndex(null);
    }
  };

  const addCriteria = () => {
    if (selectedFeedbackIndex !== null && newCriteriaName.trim()) {
      const updatedFeedbacks = [...feedbacks];
      updatedFeedbacks[selectedFeedbackIndex].criterias.push({
        name: newCriteriaName.trim(),
        description: newCriteriaDescription.trim(),
        weight: newCriteriaWeight,
      });
      setFeedbacks(updatedFeedbacks);
      setNewCriteriaName('');
      setNewCriteriaDescription('');
      setNewCriteriaWeight(1);
    }
  };

  const removeCriteria = (feedbackIndex: number, criteriaIndex: number) => {
    const updatedFeedbacks = [...feedbacks];
    updatedFeedbacks[feedbackIndex].criterias = updatedFeedbacks[feedbackIndex].criterias.filter(
      (_, i) => i !== criteriaIndex,
    );
    setFeedbacks(updatedFeedbacks);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isViewing ? 'Visualizar Função' : isEditing ? 'Editar Função' : 'Nova Função'}</DialogTitle>
          <DialogDescription>
            {isViewing
              ? 'Visualize os detalhes da função.'
              : isEditing
              ? 'Edite as informações da função.'
              : 'Preencha as informações para criar uma nova função.'}
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="w-full">
            <TabsTrigger value="geral">Geral</TabsTrigger>
            <TabsTrigger value="competencias">Competências</TabsTrigger>
            <TabsTrigger value="criterios">Critérios de Avaliação</TabsTrigger>
          </TabsList>

          <TabsContent value="geral" className="space-y-6">
            {/* Nome */}
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-medium">
                Nome *
              </Label>
              <Input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Digite o nome da função"
                disabled={isReadOnly}
                className={isReadOnly ? 'bg-gray-50' : ''}
              />
            </div>

            {/* Setor */}
            <div className="space-y-2">
              <Label htmlFor="sector" className="text-sm font-medium">
                Setor
              </Label>
              <SectorSelect
                value={sectorId}
                onChange={setSectorId}
                placeholder="Selecione um setor (opcional)"
                disabled={isReadOnly}
                readOnly={isReadOnly}
              />
            </div>

            {/* Descrição */}
            <div className="space-y-2">
              <Label htmlFor="description" className="text-sm font-medium">
                Descrição
              </Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Digite uma descrição para a função (opcional)"
                disabled={isReadOnly}
                className={`min-h-[100px] ${isReadOnly ? 'bg-gray-50' : ''}`}
              />
            </div>

            {/* Status */}
            <div className="flex items-center space-x-2 rounded-lg border p-4">
              <Checkbox id="isActive" checked={isActive} onCheckedChange={handleCheckboxChange} disabled={isReadOnly} />
              <Label
                htmlFor="isActive"
                className={`text-sm font-medium leading-none ${
                  isReadOnly ? 'text-gray-500' : 'peer-disabled:cursor-not-allowed peer-disabled:opacity-70'
                }`}
              >
                Função Ativa
              </Label>
            </div>
          </TabsContent>

          <TabsContent value="competencias" className="space-y-6">
            {/* Competências */}
            <div className="space-y-4">
              <Label htmlFor="competencies" className="text-sm font-medium">
                Competências
              </Label>
              <div className="flex gap-2">
                <Input
                  id="competencies"
                  type="text"
                  value={newCompetency}
                  onChange={(e) => setNewCompetency(e.target.value)}
                  placeholder="Digite uma competência"
                  disabled={isReadOnly}
                  onKeyDown={(e) => e.key === 'Enter' && addCompetency()}
                />
                <Button
                  type="button"
                  onClick={addCompetency}
                  disabled={isReadOnly || !newCompetency.trim()}
                  className="bg-teal-600 hover:bg-teal-700 text-white hover:text-white"
                >
                  Adicionar
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {competencies.map((competency, index) => (
                  <div
                    key={`competency-${index}`}
                    className="bg-gray-100 px-3 py-1 rounded-full flex items-center gap-1"
                  >
                    <span>{competency}</span>
                    {!isReadOnly && (
                      <button
                        type="button"
                        onClick={() => removeCompetency(index)}
                        className="text-gray-500 hover:text-gray-700"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Treinamentos Requeridos */}
            <div className="space-y-4">
              <Label htmlFor="requiredTraining" className="text-sm font-medium">
                Treinamentos Requeridos
              </Label>
              <div className="flex gap-2">
                <Input
                  id="requiredTraining"
                  type="text"
                  value={newTraining}
                  onChange={(e) => setNewTraining(e.target.value)}
                  placeholder="Digite um treinamento requerido"
                  disabled={isReadOnly}
                  onKeyDown={(e) => e.key === 'Enter' && addTraining()}
                />
                <Button
                  type="button"
                  onClick={addTraining}
                  disabled={isReadOnly || !newTraining.trim()}
                  className="bg-teal-600 hover:bg-teal-700 text-white hover:text-white"
                >
                  Adicionar
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {requiredTraining.map((training, index) => (
                  <div key={`training-${index}`} className="bg-gray-100 px-3 py-1 rounded-full flex items-center gap-1">
                    <span>{training}</span>
                    {!isReadOnly && (
                      <button
                        type="button"
                        onClick={() => removeTraining(index)}
                        className="text-gray-500 hover:text-gray-700"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="criterios" className="space-y-6">
            {/* Grupos de Feedback */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <Label className="text-sm font-medium">Grupos de Avaliação</Label>
                {!isReadOnly && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setNewFeedbackName('');
                      setNewFeedbackDescription('');
                      setSelectedFeedbackIndex(null);
                    }}
                    className="text-xs"
                  >
                    Novo Grupo
                  </Button>
                )}
              </div>

              {/* Adicionar/Editar Grupo */}
              {!isReadOnly && (
                <div className="space-y-4 border p-4 rounded-md">
                  <div className="space-y-2">
                    <Label htmlFor="feedbackName" className="text-sm font-medium">
                      Nome do Grupo
                    </Label>
                    <Input
                      id="feedbackName"
                      type="text"
                      value={newFeedbackName}
                      onChange={(e) => setNewFeedbackName(e.target.value)}
                      placeholder="Digite o nome do grupo de avaliação"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="feedbackDescription" className="text-sm font-medium">
                      Descrição
                    </Label>
                    <Textarea
                      id="feedbackDescription"
                      value={newFeedbackDescription}
                      onChange={(e) => setNewFeedbackDescription(e.target.value)}
                      placeholder="Digite uma descrição para o grupo (opcional)"
                      className="min-h-[80px]"
                    />
                  </div>
                  <Button
                    type="button"
                    onClick={addFeedbackGroup}
                    disabled={!newFeedbackName.trim()}
                    className="bg-teal-600 hover:bg-teal-700 text-white hover:text-white"
                  >
                    Adicionar Grupo
                  </Button>
                </div>
              )}

              {/* Lista de Grupos */}
              <div className="space-y-2">
                {feedbacks.length === 0 ? (
                  <div className="text-center py-4 text-gray-500">Nenhum grupo de avaliação cadastrado</div>
                ) : (
                  <div className="space-y-4">
                    {feedbacks.map((feedback, index) => (
                      <div key={`feedback-${index}`} className="border rounded-md p-4">
                        <div className="flex justify-between items-center mb-2">
                          <div>
                            <h4 className="font-medium">{feedback.name}</h4>
                            {feedback.description && <p className="text-sm text-gray-500">{feedback.description}</p>}
                          </div>
                          <div className="flex gap-2">
                            {!isReadOnly && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => removeFeedbackGroup(index)}
                                className="text-red-500 hover:text-red-700 hover:bg-red-50"
                              >
                                Remover
                              </Button>
                            )}
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => setSelectedFeedbackIndex(selectedFeedbackIndex === index ? null : index)}
                              className="text-teal-600 hover:text-teal-700 hover:bg-teal-50"
                            >
                              {selectedFeedbackIndex === index ? 'Fechar' : 'Critérios'}
                            </Button>
                          </div>
                        </div>

                        {/* Critérios do Grupo */}
                        {selectedFeedbackIndex === index && (
                          <div className="mt-4 space-y-4">
                            <div className="border-t pt-4">
                              <h5 className="font-medium mb-2">Critérios de Avaliação</h5>

                              {/* Adicionar Critério */}
                              {!isReadOnly && (
                                <div className="space-y-4 border p-4 rounded-md mb-4">
                                  <div className="space-y-2">
                                    <Label htmlFor="criteriaName" className="text-sm font-medium">
                                      Nome do Critério
                                    </Label>
                                    <Input
                                      id="criteriaName"
                                      type="text"
                                      value={newCriteriaName}
                                      onChange={(e) => setNewCriteriaName(e.target.value)}
                                      placeholder="Digite o nome do critério"
                                    />
                                  </div>
                                  <div className="space-y-2">
                                    <Label htmlFor="criteriaDescription" className="text-sm font-medium">
                                      Descrição
                                    </Label>
                                    <Textarea
                                      id="criteriaDescription"
                                      value={newCriteriaDescription}
                                      onChange={(e) => setNewCriteriaDescription(e.target.value)}
                                      placeholder="Digite uma descrição para o critério (opcional)"
                                      className="min-h-[80px]"
                                    />
                                  </div>
                                  <div className="space-y-2">
                                    <Label htmlFor="criteriaWeight" className="text-sm font-medium">
                                      Peso
                                    </Label>
                                    <Select
                                      value={newCriteriaWeight.toString()}
                                      onValueChange={(value) => setNewCriteriaWeight(parseInt(value))}
                                    >
                                      <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Selecione o peso" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="1">1</SelectItem>
                                        <SelectItem value="2">2</SelectItem>
                                        <SelectItem value="3">3</SelectItem>
                                        <SelectItem value="4">4</SelectItem>
                                        <SelectItem value="5">5</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  <Button
                                    type="button"
                                    onClick={addCriteria}
                                    disabled={!newCriteriaName.trim()}
                                    className="bg-teal-600 hover:bg-teal-700 text-white hover:text-white"
                                  >
                                    Adicionar Critério
                                  </Button>
                                </div>
                              )}

                              {/* Lista de Critérios */}
                              {feedback.criterias.length === 0 ? (
                                <div className="text-center py-4 text-gray-500">Nenhum critério cadastrado</div>
                              ) : (
                                <div className="space-y-2">
                                  {feedback.criterias.map((criteria, criteriaIndex) => (
                                    <div
                                      key={`criteria-${index}-${criteriaIndex}`}
                                      className="flex justify-between items-center border p-3 rounded-md"
                                    >
                                      <div>
                                        <div className="font-medium">{criteria.name}</div>
                                        {criteria.description && (
                                          <div className="text-sm text-gray-500">{criteria.description}</div>
                                        )}
                                        <div className="text-xs text-gray-400">Peso: {criteria.weight}</div>
                                      </div>
                                      {!isReadOnly && (
                                        <Button
                                          type="button"
                                          variant="ghost"
                                          size="sm"
                                          onClick={() => removeCriteria(index, criteriaIndex)}
                                          className="text-red-500 hover:text-red-700"
                                        >
                                          Remover
                                        </Button>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <DialogFooter>
          <Button variant="ghost" onClick={() => handleOpenChange(false)} disabled={loading}>
            {isViewing ? 'Fechar' : 'Cancelar'}
          </Button>
          {!isViewing && (
            <Button
              onClick={handleSubmit}
              disabled={loading}
              className="bg-teal-600 hover:bg-teal-700 text-white hover:text-white"
            >
              {loading ? 'Salvando...' : isEditing ? 'Salvar' : 'Criar'}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
