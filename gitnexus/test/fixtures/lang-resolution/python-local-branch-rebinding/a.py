class A:
    def save(self):
        pass

    def before(self):
        pass


def make_a() -> A:
    return A()
