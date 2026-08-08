import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, X } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Input, Select, Textarea } from '@/components/ui/Input'
import { ErrorState } from '@/components/ui/EmptyState'
import { useToast } from '@/components/ui/Toast'
import { extractApiError } from '@/lib/apiClient'
import { teamsApi } from '@/features/teams/api/teamsApi'
import { tasksApi } from '../api/tasksApi'
import { PRIORITIES, PRIORITY_LABEL } from '../constants'
import type { Task, TaskPriority } from '../types'

/** `<input type="date">` needs a bare `YYYY-MM-DD` value. */
function toDateInput(value?: string): string {
  if (!value) return ''
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return ''
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function normalizeTags(values: string[]): string[] {
  return [...new Set(values.map((tag) => tag.trim()).filter(Boolean))]
}

function taskUserId(value: Task['assignedTo'][number]): string {
  return typeof value === 'string' ? value : value._id
}

/**
 * Thin wrapper so the form below mounts fresh every time the dialog opens,
 * which keeps its initial state derived straight from props.
 */
export function TaskFormModal({
  open,
  onClose,
  /** Present = edit mode; absent = create mode. */
  task,
  defaultTeam,
}: {
  open: boolean
  onClose: () => void
  task?: Task
  defaultTeam?: string
}) {
  if (!open) return null
  return (
    <TaskForm
      key={task?._id ?? 'new'}
      onClose={onClose}
      task={task}
      defaultTeam={defaultTeam}
    />
  )
}

function TaskForm({
  onClose,
  task,
  defaultTeam,
}: {
  onClose: () => void
  task?: Task
  defaultTeam?: string
}) {
  const qc = useQueryClient()
  const toast = useToast()
  const isEdit = !!task

  const [title, setTitle] = useState(task?.title ?? '')
  const [description, setDescription] = useState(task?.description ?? '')
  const [priority, setPriority] = useState<TaskPriority>(
    task?.priority ?? 'medium',
  )
  const [dueDate, setDueDate] = useState(toDateInput(task?.dueDate))
  const [team, setTeam] = useState(
    typeof task?.team === 'object' && task.team
      ? task.team._id
      : typeof task?.team === 'string'
        ? task.team
        : (defaultTeam ?? ''),
  )
  const [assignedTo, setAssignedTo] = useState<string[]>(
    task?.assignedTo?.map(taskUserId) ?? [],
  )
  const [tags, setTags] = useState<string[]>(normalizeTags(task?.tags ?? []))
  const [tagDraft, setTagDraft] = useState('')
  const [error, setError] = useState<string | null>(null)

  const { data: teams } = useQuery({
    queryKey: ['teams'],
    queryFn: () => teamsApi.listMine(),
  })

  const taskTeamId =
    typeof task?.team === 'object' && task.team
      ? task.team._id
      : typeof task?.team === 'string'
        ? task.team
        : ''
  const activeTeamId = isEdit ? taskTeamId : team

  const { data: selectedTeam, isLoading: teamLoading } = useQuery({
    queryKey: ['team', activeTeamId],
    queryFn: () => teamsApi.getOne(activeTeamId),
    enabled: !!activeTeamId,
  })

  const teamMembers = useMemo(() => selectedTeam?.members ?? [], [selectedTeam])

  const mutation = useMutation({
    mutationFn: () => {
      const payload = {
        title: title.trim(),
        description: description.trim() || undefined,
        priority,
        dueDate: dueDate || undefined,
        tags: normalizeTags(tags),
        assignedTo: assignedTo.length > 0 ? assignedTo : [],
      }

      return isEdit
        ? tasksApi.update(task._id, payload)
        : tasksApi.create({
            ...payload,
            team: team || undefined,
            assignedTo: assignedTo.length > 0 ? assignedTo : undefined,
          })
    },
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: ['tasks'] })
      if (isEdit) qc.invalidateQueries({ queryKey: ['task', updated._id] })
      toast.success(isEdit ? 'Task updated' : 'Task created')
      onClose()
    },
    onError: (err) =>
      setError(
        extractApiError(
          err,
          isEdit ? 'Could not update task' : 'Could not create task',
        ),
      ),
  })

  const addTag = () => {
    const value = tagDraft.trim()
    if (!value) return
    setTags((current) => normalizeTags([...current, value]))
    setTagDraft('')
  }

  const removeTag = (tag: string) => {
    setTags((current) => current.filter((item) => item !== tag))
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={isEdit ? 'Edit task' : 'Create a task'}
      description={
        isEdit
          ? 'Update the details of this task.'
          : 'Add a task to your personal list or a team board.'
      }
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={mutation.isPending}>
            Cancel
          </Button>
          <Button
            form="task-form"
            type="submit"
            loading={mutation.isPending}
            disabled={title.trim().length < 2}
          >
            {isEdit ? 'Save changes' : 'Create task'}
          </Button>
        </>
      }
    >
      <form
        id="task-form"
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          setError(null)
          mutation.mutate()
        }}
      >
        <Input
          label="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Ship the onboarding flow"
          maxLength={200}
          required
          autoFocus
        />

        <Textarea
          label="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Add context, links or acceptance criteria..."
          maxLength={2000}
          hint={`${description.length}/2000`}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {PRIORITY_LABEL[p]}
              </option>
            ))}
          </Select>
          <Input
            label="Due date"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
        </div>

        {!isEdit ? (
          <Select
            label="Team"
            value={team}
            onChange={(e) => {
              setTeam(e.target.value)
              setAssignedTo([])
            }}
            hint="A team task also gets its own chat thread."
          >
            <option value="">Personal task</option>
            {(teams ?? []).map((t) => (
              <option key={t._id} value={t._id}>
                {t.name}
              </option>
            ))}
          </Select>
        ) : null}

        {activeTeamId ? (
          <div className="space-y-2">
            <div>
              <label className="block text-sm font-medium text-fg">Assignees</label>
              <p className="mt-1 text-xs text-muted">
                Select team members to notify and assign to this task.
              </p>
            </div>

            {teamLoading ? (
              <div className="rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-sm text-muted">
                Loading team members...
              </div>
            ) : teamMembers.length > 0 ? (
              <div className="max-h-44 space-y-2 overflow-auto rounded-xl border border-border bg-surface-2 p-3">
                {teamMembers.map((member) => {
                  const id = member.user._id
                  const checked = assignedTo.includes(id)
                  return (
                    <label
                      key={id}
                      className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 text-sm transition hover:bg-surface-3"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setAssignedTo((current) =>
                            checked
                              ? current.filter((item) => item !== id)
                              : [...current, id],
                          )
                        }
                        className="h-4 w-4 rounded border-border text-brand focus:ring-brand"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium text-fg">
                          {member.user.name}
                        </span>
                        <span className="block truncate text-xs text-muted">
                          {member.user.email}
                        </span>
                      </span>
                      {checked ? <Check size={14} className="text-brand" /> : null}
                    </label>
                  )
                })}
              </div>
            ) : (
              <div className="rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-sm text-muted">
                This team has no members yet.
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border px-3 py-2.5 text-sm text-muted">
            Pick a team first to assign members.
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-sm font-medium text-fg">Tags</label>
          <div className="flex gap-2">
            <Input
              value={tagDraft}
              onChange={(e) => setTagDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ',') {
                  e.preventDefault()
                  addTag()
                }
              }}
              placeholder="Type a tag and press Enter"
              className="flex-1"
            />
            <Button type="button" variant="outline" onClick={addTag}>
              Add
            </Button>
          </div>
          {tags.length > 0 ? (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 rounded-full bg-surface-3 px-2.5 py-1 text-xs font-medium text-fg"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    className="text-subtle transition hover:text-danger"
                    aria-label={`Remove ${tag}`}
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
          ) : null}
        </div>

        {error ? <ErrorState message={error} /> : null}
      </form>
    </Modal>
  )
}
