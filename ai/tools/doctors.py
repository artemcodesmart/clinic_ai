
from appointments.services import get_clinic_doctors


def handle_list_doctors(conversation):
    """
    Возвращает список активных врачей клиники.
    """

    clinic = conversation.lead.clinic

    doctors = get_clinic_doctors(clinic)

    return {
        "success": True,
        "doctors": [
            {
                "id": str(doctor["id"]),
                "name": doctor["name"],
                "specialty": doctor["specialty"],
            }
            for doctor in doctors
        ],
    }
