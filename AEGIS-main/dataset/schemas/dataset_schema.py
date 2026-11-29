from enum import Enum
from typing import Optional, Literal
from pydantic import BaseModel, Field, field_validator


class LanguageType(str, Enum):
    HINGLISH = "hinglish"
    HINDI = "hindi"
    ENGLISH = "english"


class ScriptType(str, Enum):
    LATIN = "latin"
    DEVANAGARI = "devanagari"


class Archetype(str, Enum):
    FEDEX_CUSTOMS_DRUGS = "fedex_customs_drugs"
    TRAI_SIM_BLOCKING = "trai_sim_blocking"
    CBI_ED_MONEY_LAUNDERING = "cbi_ed_money_laundering"
    POLICE_DIGITAL_ARREST = "police_digital_arrest"
    RBI_ESCROW_VERIFICATION = "rbi_escrow_verification"
    BENIGN_BANK_SERVICE = "benign_bank_service"
    BENIGN_POLICE_VERIFICATION = "benign_police_verification"
    BENIGN_COURIER_DELIVERY = "benign_courier_delivery"
    BENIGN_FAMILY_URGENT = "benign_family_urgent"
    BENIGN_GENERAL_CALL = "benign_general_call"


class ScamSample(BaseModel):
    id: str = Field(..., description="Unique sample identifier")
    text: str = Field(..., min_length=5, description="Sentence text (Hindi, English, or Hinglish)")
    language: LanguageType = Field(default=LanguageType.HINGLISH)
    script: ScriptType = Field(default=ScriptType.LATIN)
    scam_archetype: Archetype
    
    # 5 Manipulation layers
    authority_impersonation: Literal[0, 1] = Field(..., description="Impersonates CBI, Police, ED, TRAI, Court, etc.")
    urgency: Literal[0, 1] = Field(..., description="Pressures immediate action (turant, within 2 hours)")
    isolation: Literal[0, 1] = Field(..., description="Demands silence / secret room / do not disconnect video call")
    threat: Literal[0, 1] = Field(..., description="Threatens arrest warrant, jail, frozen assets, FIR")
    payment_demand: Literal[0, 1] = Field(..., description="Demands transfer to 'verification' account, bail, penalty")
    
    # Ground truth overall label
    is_scam: Literal[0, 1] = Field(..., description="1 for scam, 0 for legitimate/benign")
    source: Literal["real_transcript", "synthetic_ai", "slot_combinatorial", "augmented_asr"]

    @field_validator("is_scam")
    @classmethod
    def validate_scam_consistency(cls, v, info):
        archetype = info.data.get("scam_archetype")
        if archetype and archetype.value.startswith("benign_") and v != 0:
            raise ValueError(f"Archetype {archetype} must have is_scam=0")
        if archetype and not archetype.value.startswith("benign_") and v != 1:
            raise ValueError(f"Archetype {archetype} must have is_scam=1")
        return v
