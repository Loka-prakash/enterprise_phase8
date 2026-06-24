from sqlalchemy import select

from app.models.audit_log_model import AuditLog


def create_audit_log(
    db,
    user_id,
    action,
    entity,
    entity_id=None,
    module_name=None,
    action_type=None,
    record_id=None,
    old_data=None,
    new_data=None,
    ip_address=None,
    user_agent=None
):

    audit_log = AuditLog(

        user_id=user_id,

        action=action,

        entity=entity,

        entity_id=entity_id,

        module_name=module_name,

        action_type=action_type,

        record_id=record_id,

        old_data=old_data,

        new_data=new_data,

        ip_address=ip_address,

        user_agent=user_agent
    )

    db.add(audit_log)

    db.commit()

    db.refresh(audit_log)

    return audit_log


def fetch_audit_logs(
    db
):

    return db.execute(
        select(AuditLog).order_by(
            AuditLog.timestamp.desc()
        )
    ).scalars().all()


def get_audit_log_by_id(
    db,
    log_id
):

    return db.execute(
        select(AuditLog).where(
            AuditLog.id == log_id
        )
    ).scalar_one_or_none()


def get_audit_logs_by_module(
    db,
    module_name
):

    return db.execute(
        select(AuditLog).where(
            AuditLog.module_name == module_name
        ).order_by(
            AuditLog.timestamp.desc()
        )
    ).scalars().all()


def get_audit_logs_by_user(
    db,
    user_id
):

    return db.execute(
        select(AuditLog).where(
            AuditLog.user_id == user_id
        ).order_by(
            AuditLog.timestamp.desc()
        )
    ).scalars().all()


def get_audit_logs_by_date_range(
    db,
    start_date,
    end_date
):

    return db.execute(
        select(AuditLog).where(
            AuditLog.timestamp >= start_date,
            AuditLog.timestamp <= end_date
        ).order_by(
            AuditLog.timestamp.desc()
        )
    ).scalars().all()
    
def get_audit_logs_statement():

    return select(AuditLog).order_by(
        AuditLog.timestamp.desc()
    )