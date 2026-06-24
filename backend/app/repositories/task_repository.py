from sqlalchemy import select, delete as sa_delete

from sqlalchemy.orm import Session

from app.models.task_model import Task
from app.models.task_history_model import TaskHistory
from app.models.task_comment_model import TaskComment
from app.models.document_model import Document
from app.models.approval_model import Approval


def create_task(

    db: Session,

    task_data,

    created_by: int
):

    task = Task(

        title=task_data.title,

        description=
        task_data.description,

        priority=
        task_data.priority,

        status="todo",

        due_date=
        task_data.due_date,

        assigned_to=
        task_data.assigned_to,

        created_by=created_by,

        updated_by=created_by
    )

    db.add(task)

    db.commit()

    db.refresh(task)

    return task


def get_all_tasks(
    db: Session
):

    result = db.execute(
        select(Task)
    )

    return result.scalars().all()


def get_task_by_id(

    db: Session,

    task_id: int
):

    result = db.execute(
        select(Task).where(
            Task.id == task_id
        )
    )

    return result.scalar_one_or_none()


def update_task(

    db: Session,

    task: Task,

    task_data,

    updated_by: int
):

    task.title = (
        task_data.title
    )

    task.description = (
        task_data.description
    )

    task.priority = (
        task_data.priority
    )

    task.due_date = (
        task_data.due_date
    )

    task.assigned_to = (
        task_data.assigned_to
    )

    task.updated_by = (
        updated_by
    )

    db.commit()

    db.refresh(task)

    return task


def delete_task(

    db: Session,

    task: Task
):
    db.execute(sa_delete(TaskHistory).where(TaskHistory.task_id == task.id))
    db.execute(sa_delete(TaskComment).where(TaskComment.task_id == task.id))
    db.execute(sa_delete(Document).where(Document.task_id == task.id))
    db.execute(sa_delete(Approval).where(Approval.task_id == task.id))
    db.flush()

    db.delete(task)

    db.commit()
