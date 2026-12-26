"""rename username to name

Revision ID: 35f10164c349
Revises: e9d1f36dfc09
Create Date: 2026-12-26 19:53:42.121187

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '35f10164c349'
down_revision: Union[str, Sequence[str], None] = 'e9d1f36dfc09'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    with op.batch_alter_table("users") as batch_op:
        batch_op.alter_column("username", new_column_name="name")


def downgrade() -> None:
    with op.batch_alter_table("users") as batch_op:
        batch_op.alter_column("name", new_column_name="username")
