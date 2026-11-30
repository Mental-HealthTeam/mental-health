"""limit user name to 100 characters

Revision ID: d1f4a7c9e2b3
Revises: 42d09d10d760
Create Date: 2026-11-30 01:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "d1f4a7c9e2b3"
down_revision: Union[str, Sequence[str], None] = "42d09d10d760"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Cut names longer than 100 characters, then shrink the column."""
    op.execute(
        "UPDATE users SET name = left(name, 100) "
        "WHERE char_length(name) > 100"
    )
    op.alter_column(
        "users",
        "name",
        existing_type=sa.String(length=255),
        type_=sa.String(length=100),
        existing_nullable=True,
    )


def downgrade() -> None:
    """Restore the 255 limit. Names cut by the upgrade stay shortened."""
    op.alter_column(
        "users",
        "name",
        existing_type=sa.String(length=100),
        type_=sa.String(length=255),
        existing_nullable=True,
    )
