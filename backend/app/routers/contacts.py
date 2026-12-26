from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Contact, User
from app.dependencies import get_current_user
from app.schemas import ContactCreate, ContactOut, ContactUpdate, Category

router = APIRouter(prefix="/contacts", tags=["contacts"])

def get_owned_contacts(
        contact_id: int,
        db: Session = Depends(get_db),
        user: User = Depends(get_current_user),
) -> Contact:
    contact = db.scalar(
        select(Contact).where(Contact.id == contact_id, Contact.user_id == user.id)
    )
    if contact is None:
        raise HTTPException(404, "Contact not found")
    return contact

@router.get("", response_model=list[ContactOut])
def list_contacts(
    search: str | None = None,
    category: Category | None = None,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    query = select(Contact).where(Contact.user_id == user.id)
    if search:
        query = query.where(
            or_(
                Contact.name.icontains(search, autoescape=True),
                Contact.email.icontains(search, autoescape=True),
                Contact.phone.icontains(search, autoescape=True),
            )
        )
    if category:
        query = query.where(Contact.category == category)
    contacts = db.scalars(query.order_by(Contact.category, Contact.name)).all()
    return contacts

@router.post("", response_model=ContactOut, status_code=201)
def create_contact(
    data: ContactCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    contact = Contact(**data.model_dump(), user_id=user.id)
    db.add(contact)
    db.commit()
    db.refresh(contact)
    return contact

@router.get("/{contact_id}", response_model=ContactOut)
def get_contact(contact: Contact = Depends(get_owned_contacts)):
    return contact

@router.patch("/{contact_id}", response_model=ContactOut)
def update_contact(
    data: ContactUpdate,
    contact: Contact = Depends(get_owned_contacts),
    db: Session = Depends(get_db),
):
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(contact, field, value)
    db.commit()
    db.refresh(contact)
    return contact

@router.delete("/{contact_id}", status_code=204)
def delete_contact(
    contact: Contact = Depends(get_owned_contacts),
    db: Session = Depends(get_db),
):
    db.delete(contact)
    db.commit()