import asyncio
from sqlalchemy import select, update
from database import AsyncSessionLocal
import models

async def update_seed():
    async with AsyncSessionLocal() as session:
        # Find Jane Doe
        c_res = await session.execute(select(models.Citizen).where(models.Citizen.phone_number == "9876543210"))
        citizen = c_res.scalars().first()
        citizen_id = citizen.id if citizen else 1

        # Update complaints
        await session.execute(
            update(models.Complaint)
            .where(models.Complaint.citizen_name == "Jane Doe")
            .values(citizen_phone="9876543210", citizen_id=citizen_id)
        )
        await session.commit()
        print(f"Successfully updated seeded complaints for Jane Doe (phone=9876543210, id={citizen_id})")

if __name__ == "__main__":
    asyncio.run(update_seed())
