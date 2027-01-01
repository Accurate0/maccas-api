use async_graphql::{Error, ErrorExtensions, ServerError, Value};

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Rejection {
    OfferUnavailable,
    OfferLimitReached,
}

impl Rejection {
    const ALL: [Self; 2] = [Self::OfferUnavailable, Self::OfferLimitReached];

    fn code(self) -> &'static str {
        match self {
            Self::OfferUnavailable => "OFFER_UNAVAILABLE",
            Self::OfferLimitReached => "OFFER_LIMIT_REACHED",
        }
    }

    fn message(self) -> &'static str {
        match self {
            Self::OfferUnavailable => "offer is not available at this store",
            Self::OfferLimitReached => "cannot have more offers active",
        }
    }

    pub fn error(self) -> Error {
        Error::new(self.message()).extend_with(|_, extensions| extensions.set("code", self.code()))
    }
}

pub fn is_rejection(error: &ServerError) -> bool {
    let code = error
        .extensions
        .as_ref()
        .and_then(|extensions| extensions.get("code"));

    matches!(code, Some(Value::String(code)) if Rejection::ALL.iter().any(|r| r.code() == code))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_known_codes_are_rejections() {
        let position = async_graphql::Pos::default();

        for rejection in Rejection::ALL {
            assert!(is_rejection(&rejection.error().into_server_error(position)));
        }

        assert!(!is_rejection(&ServerError::new("boom", None)));
        assert!(!is_rejection(
            &Error::new("boom")
                .extend_with(|_, extensions| extensions.set("code", "OTHER"))
                .into_server_error(position)
        ));
    }
}
