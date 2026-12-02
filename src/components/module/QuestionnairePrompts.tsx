import { useModuleAnswers } from '../../hooks/useModuleAnswers.ts'
import { fieldKey, openKey, readAnswer, respondentLabel, respondentsFor } from '../../lib/questionnaireForm.ts'
import type { ActivityWho, Questionnaire, QuestionnairePart } from '../../types/models.ts'
import { TextAnswer } from './TextAnswer.tsx'

type PromptProps = {
  moduleNumber: number
  questionnaire: Questionnaire
}

function answerId(questionnaireId: string, moduleNumber: number, respondent: ActivityWho, itemKey: string) {
  return `${questionnaireId}-${moduleNumber}-${respondent}-${itemKey}`
}

function PartFields({
  moduleNumber,
  questionnaireId,
  respondent,
  part,
  partIndex,
}: {
  moduleNumber: number
  questionnaireId: string
  respondent: ActivityWho
  part: QuestionnairePart
  partIndex: number
}) {
  const { bundle, setQuestionnaireAnswer } = useModuleAnswers(moduleNumber)

  return (
    <div className="flex flex-col gap-4">
      <h4 className="font-serif text-2xl leading-snug font-medium">{part.name}</h4>
      {(part.fields ?? []).map((field, fieldIndex) => {
        const itemKey = fieldKey(partIndex, fieldIndex)
        return (
          <TextAnswer
            key={itemKey}
            id={answerId(questionnaireId, moduleNumber, respondent, itemKey)}
            label={field}
            value={readAnswer(bundle, moduleNumber, questionnaireId, respondent, itemKey)}
            onChange={(value) => setQuestionnaireAnswer(questionnaireId, respondent, itemKey, value)}
          />
        )
      })}
    </div>
  )
}

export function QuestionnaireDynamic({ moduleNumber, questionnaire }: PromptProps) {
  const { bundle } = useModuleAnswers(moduleNumber)
  const parts = questionnaire.parts ?? []

  return (
    <div className="flex flex-col gap-10">
      {respondentsFor(questionnaire.who).map((respondent, index) => (
        <div key={respondent} className={`flex flex-col gap-6 ${index > 0 ? 'border-t border-border pt-8' : ''}`}>
          <p className="text-base text-marian-ink">{respondentLabel(respondent, bundle.couple)}</p>
          {parts.map((part, partIndex) => (
            <PartFields
              key={part.name}
              moduleNumber={moduleNumber}
              questionnaireId={questionnaire.id}
              respondent={respondent}
              part={part}
              partIndex={partIndex}
            />
          ))}
        </div>
      ))}
    </div>
  )
}

export function QuestionnaireOpen({ moduleNumber, questionnaire }: PromptProps) {
  const { bundle, setQuestionnaireAnswer } = useModuleAnswers(moduleNumber)
  const sections = questionnaire.sections ?? []

  return (
    <div className="flex flex-col gap-10">
      {respondentsFor(questionnaire.who).map((respondent, index) => (
        <div key={respondent} className={index > 0 ? 'border-t border-border pt-8' : undefined}>
          <p className="text-base text-marian-ink">{respondentLabel(respondent, bundle.couple)}</p>
          <div className="mt-4 flex flex-col gap-8">
            {sections.map((section, sectionIndex) => (
              <div key={section.name} className="flex flex-col gap-4">
                <h4 className="font-serif text-2xl leading-snug font-medium">{section.name}</h4>
                {section.items.map((item) => {
                  const itemKey = openKey(sectionIndex, item.n)
                  return (
                    <TextAnswer
                      key={itemKey}
                      id={answerId(questionnaire.id, moduleNumber, respondent, itemKey)}
                      label={`${item.n}. ${item.text}`}
                      value={readAnswer(bundle, moduleNumber, questionnaire.id, respondent, itemKey)}
                      onChange={(value) =>
                        setQuestionnaireAnswer(questionnaire.id, respondent, itemKey, value)
                      }
                    />
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
